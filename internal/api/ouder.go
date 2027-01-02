package api

import (
	"errors"
	"io"
	"net/http"
	"strings"
	"sync"
	"time"

	"github.com/ArjanM83/school-spark/internal/game"
	"github.com/ArjanM83/school-spark/internal/logging"
	"github.com/ArjanM83/school-spark/internal/store"
)

// ---- pin sessions ---------------------------------------------------------------
//
// A player with a pin (the parent profile) is opened with the pin; the
// server then hands out a token (store.NewSession). The GUI keeps the tokens
// of the profiles opened on that device in localStorage and sends them all
// as X-Token, comma separated. So a profile stays open on that device until
// it is locked again there, its pin changes or it was not used for a year
// (store.SessionIdle); the sessions are in the database and survive a
// restart. Then the GUI gets "pincode nodig", asks /api/auth which tokens
// still hold and asks for the pin again. For a profile that asks for its pin
// every time (store.Player.PinAlways) the GUI keeps the token in memory only.

// requestTokens are the tokens the request carries.
func requestTokens(r *http.Request) []string {
	var out []string
	for _, t := range strings.Split(r.Header.Get("X-Token"), ",") {
		if t = strings.TrimSpace(t); t != "" && len(out) < 8 {
			out = append(out, t)
		}
	}
	return out
}

// tokenFor returns the request's token of a player ("" when it has none).
func tokenFor(st *store.Store, r *http.Request, playerID int64) string {
	for _, t := range requestTokens(r) {
		if id, ok := st.SessionPlayer(t); ok && id == playerID {
			return t
		}
	}
	return ""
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
	if tokenFor(st, r, playerID) != "" {
		return true
	}
	forbidden(w, errLocked)
	return false
}

// parent allows a request only with the token of a parent profile.
func parent(st *store.Store, w http.ResponseWriter, r *http.Request) bool {
	for _, t := range requestTokens(r) {
		if id, ok := st.SessionPlayer(t); ok {
			if p, err := st.GetPlayer(id); err == nil && p.Role == store.RoleParent {
				return true
			}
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
		token, err := st.NewSession(pid)
		if err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, 200, map[string]string{"token": token})
	})

	// Lock a pin profile again on this device: its session ends.
	mux.HandleFunc("POST /api/players/{id}/lock", func(w http.ResponseWriter, r *http.Request) {
		pid, err := id(r)
		if err != nil {
			fail(w, err)
			return
		}
		if t := tokenFor(st, r, pid); t != "" {
			if err := st.EndSession(t); err != nil {
				fail(w, err)
				return
			}
		}
		writeJSON(w, 200, map[string]bool{"ok": true})
	})

	// Which of the request's tokens still open a profile: the players, in
	// the order of the tokens (0 for a token that no longer holds).
	mux.HandleFunc("GET /api/auth", func(w http.ResponseWriter, r *http.Request) {
		out := []int64{}
		for _, t := range requestTokens(r) {
			id, _ := st.SessionPlayer(t)
			out = append(out, id)
		}
		writeJSON(w, 200, map[string][]int64{"players": out})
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
			MaxMistakes int `json:"max_mistakes"`
		}
		if err := readJSON(r, &in); err != nil {
			fail(w, err)
			return
		}
		if err := st.SetToets(r.PathValue("key"), in.MaxMistakes); err != nil {
			fail(w, err)
			return
		}
		logging.Info("Toets %s: %d mistakes allowed", r.PathValue("key"), in.MaxMistakes)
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
