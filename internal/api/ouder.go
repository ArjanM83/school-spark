package api

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"io"
	"net/http"
	"strings"
	"sync"
	"time"

	"github.com/ArjanM83/am-basisschool/internal/game"
	"github.com/ArjanM83/am-basisschool/internal/logging"
	"github.com/ArjanM83/am-basisschool/internal/store"
)

// ---- pin sessions ---------------------------------------------------------------
//
// A player with a pin (the parent profile) is opened with the pin; the
// server then hands out a token that the GUI sends as X-Token and keeps in
// sessionStorage (kept on a reload, gone when the tab closes; going back to
// the player list forgets it). Tokens live in the server's memory: after
// sessionTTL or a restart the GUI gets "pincode nodig" and asks again.

type session struct {
	player  int64
	expires time.Time
}

var (
	sessMu   sync.Mutex
	sessions = map[string]session{}
)

const sessionTTL = 12 * time.Hour

func newToken(playerID int64) string {
	b := make([]byte, 24)
	rand.Read(b)
	t := hex.EncodeToString(b)
	sessMu.Lock()
	defer sessMu.Unlock()
	now := time.Now()
	for k, s := range sessions {
		if now.After(s.expires) {
			delete(sessions, k)
		}
	}
	sessions[t] = session{player: playerID, expires: now.Add(sessionTTL)}
	return t
}

// tokenPlayer returns the player whose pin opened the request's token.
func tokenPlayer(r *http.Request) (int64, bool) {
	t := r.Header.Get("X-Token")
	if t == "" {
		return 0, false
	}
	sessMu.Lock()
	defer sessMu.Unlock()
	s, ok := sessions[t]
	if !ok || time.Now().After(s.expires) {
		return 0, false
	}
	return s.player, true
}

var errLocked = errors.New("pincode nodig")

func forbidden(w http.ResponseWriter, err error) {
	writeJSON(w, http.StatusForbidden, map[string]string{"error": err.Error()})
}

// guard allows changes to a player with a pin only with that player's token.
func guard(st *store.Store, w http.ResponseWriter, r *http.Request, playerID int64) bool {
	p, err := st.GetPlayer(playerID)
	if err != nil {
		fail(w, err)
		return false
	}
	if !p.Locked {
		return true
	}
	if id, ok := tokenPlayer(r); ok && id == playerID {
		return true
	}
	forbidden(w, errLocked)
	return false
}

// parent allows a request only with the token of a parent profile.
func parent(st *store.Store, w http.ResponseWriter, r *http.Request) bool {
	id, ok := tokenPlayer(r)
	if ok {
		if p, err := st.GetPlayer(id); err == nil && p.Role == store.RoleParent {
			return true
		}
	}
	forbidden(w, errLocked)
	return false
}

// ---- presence -------------------------------------------------------------------
//
// The GUI tells the server where a player is (every page change and every
// new question, and every 15 seconds while the page is open), so the
// parent can watch live. Kept in memory only.

type Presence struct {
	View    string    `json:"view"`
	Detail  string    `json:"detail"`
	RoundID int64     `json:"round_id"`
	At      time.Time `json:"at"`
}

var (
	presMu   sync.Mutex
	presence = map[int64]Presence{}
)

const onlineWindow = 40 * time.Second

// LivePlayer is what the parent sees of one child right now.
type LivePlayer struct {
	Player       store.Player      `json:"player"`
	Online       bool              `json:"online"`
	View         string            `json:"view"`
	Detail       string            `json:"detail"`
	Seen         string            `json:"seen"`
	LastActivity string            `json:"last_activity"`
	Round        *store.Round      `json:"round"`
	Answers      []store.AnswerRow `json:"answers"`
}

func registerOuder(mux *http.ServeMux, st *store.Store) {
	mux.HandleFunc("POST /api/players/{id}/unlock", func(w http.ResponseWriter, r *http.Request) {
		pid, err := id(r)
		if err != nil {
			fail(w, err)
			return
		}
		var in struct {
			Pin string `json:"pin"`
		}
		if err := readJSON(r, &in); err != nil {
			fail(w, err)
			return
		}
		ok, err := st.CheckPin(pid, in.Pin)
		if err != nil {
			fail(w, err)
			return
		}
		if !ok {
			time.Sleep(600 * time.Millisecond) // slows down guessing
			logging.Warn("Wrong pin for player %d", pid)
			forbidden(w, errors.New("verkeerde pincode"))
			return
		}
		writeJSON(w, 200, map[string]string{"token": newToken(pid)})
	})

	mux.HandleFunc("PUT /api/players/{id}/presence", func(w http.ResponseWriter, r *http.Request) {
		pid, err := id(r)
		if err != nil {
			fail(w, err)
			return
		}
		var in Presence
		if err := readJSON(r, &in); err != nil {
			fail(w, err)
			return
		}
		in.View, in.Detail = clip(in.View, 40), clip(in.Detail, 120)
		in.At = time.Now()
		presMu.Lock()
		presence[pid] = in
		presMu.Unlock()
		writeJSON(w, 200, map[string]bool{"ok": true})
	})

	mux.HandleFunc("GET /api/toetsen", func(w http.ResponseWriter, _ *http.Request) {
		ts, err := st.Toetsen()
		if err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, 200, ts)
	})
	mux.HandleFunc("GET /api/diplomas", func(w http.ResponseWriter, _ *http.Request) {
		ds, err := st.Diplomas()
		if err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, 200, map[string]any{"kinds": ds, "path": game.DiplomaPath})
	})
	mux.HandleFunc("GET /api/toetsen/{key}/prize", func(w http.ResponseWriter, r *http.Request) {
		mime, data, err := st.PrizeImage(r.PathValue("key"))
		if err != nil {
			fail(w, err)
			return
		}
		w.Header().Set("Content-Type", mime)
		w.Header().Set("Cache-Control", "no-cache")
		w.Write(data)
	})

	mux.HandleFunc("GET /api/ouder/live", func(w http.ResponseWriter, r *http.Request) {
		if !parent(st, w, r) {
			return
		}
		players, err := st.ListPlayers()
		if err != nil {
			fail(w, err)
			return
		}
		out := []LivePlayer{}
		for _, p := range players {
			if p.Role != store.RoleChild {
				continue
			}
			lp := LivePlayer{Player: p, Answers: []store.AnswerRow{}}
			presMu.Lock()
			pr, ok := presence[p.ID]
			presMu.Unlock()
			if ok {
				lp.Online = time.Since(pr.At) < onlineWindow
				lp.View, lp.Detail, lp.Seen = pr.View, pr.Detail, pr.At.Format(time.RFC3339)
			}
			lp.LastActivity, _ = st.LastActivity(p.ID)
			if rd, err := st.LatestRound(p.ID); err == nil {
				// The round being played, or the one just finished.
				recent := rd.Finished == nil || (lp.Online && pr.RoundID == rd.ID)
				if recent {
					lp.Round = &rd
					lp.Answers, _ = st.RoundAnswers(rd.ID)
				}
			}
			out = append(out, lp)
		}
		writeJSON(w, 200, out)
	})

	mux.HandleFunc("GET /api/ouder/players/{id}/insights", func(w http.ResponseWriter, r *http.Request) {
		if !parent(st, w, r) {
			return
		}
		pid, err := id(r)
		if err != nil {
			fail(w, err)
			return
		}
		in, err := st.Insights(pid, exercise(r))
		if err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, 200, in)
	})

	mux.HandleFunc("PUT /api/ouder/toetsen/{key}", func(w http.ResponseWriter, r *http.Request) {
		if !parent(st, w, r) {
			return
		}
		var in struct {
			LimitMS     int `json:"limit_ms"`
			MaxMistakes int `json:"max_mistakes"`
		}
		if err := readJSON(r, &in); err != nil {
			fail(w, err)
			return
		}
		if err := st.SetToets(r.PathValue("key"), in.LimitMS, in.MaxMistakes); err != nil {
			fail(w, err)
			return
		}
		logging.Info("Toets %s: %d ms per sum, %d mistakes allowed", r.PathValue("key"), in.LimitMS, in.MaxMistakes)
		writeJSON(w, 200, map[string]bool{"ok": true})
		changed()
	})
	mux.HandleFunc("PUT /api/ouder/toetsen/{key}/prize", func(w http.ResponseWriter, r *http.Request) {
		if !parent(st, w, r) {
			return
		}
		r.Body = http.MaxBytesReader(w, r.Body, 12<<20)
		if err := r.ParseMultipartForm(12 << 20); err != nil {
			fail(w, errors.New("de foto is te groot (hooguit 10 MB)"))
			return
		}
		var data []byte
		mime := ""
		if f, h, err := r.FormFile("image"); err == nil {
			defer f.Close()
			data, err = io.ReadAll(f)
			if err != nil {
				fail(w, err)
				return
			}
			mime = http.DetectContentType(data)
			if !strings.HasPrefix(mime, "image/") {
				fail(w, errors.New(h.Filename+" is geen afbeelding"))
				return
			}
		}
		if err := st.SetPrize(r.PathValue("key"), strings.TrimSpace(r.FormValue("title")), mime, data); err != nil {
			fail(w, err)
			return
		}
		logging.Info("Prize for %s set", r.PathValue("key"))
		writeJSON(w, 200, map[string]bool{"ok": true})
		changed()
	})
	mux.HandleFunc("DELETE /api/ouder/toetsen/{key}/prize", func(w http.ResponseWriter, r *http.Request) {
		if !parent(st, w, r) {
			return
		}
		if err := st.DeletePrize(r.PathValue("key")); err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, 200, map[string]bool{"ok": true})
		changed()
	})
}

func clip(s string, n int) string {
	if r := []rune(s); len(r) > n {
		return string(r[:n])
	}
	return s
}
