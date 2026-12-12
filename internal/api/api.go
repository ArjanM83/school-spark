// Package api serves the JSON API for the frontend and the frontend itself.
// There is no login: the app is only reachable on the home network, like
// AM Dashboards and AM Remote Control.
package api

import (
	"compress/gzip"
	"encoding/json"
	"errors"
	"io"
	"io/fs"
	"net/http"
	"path"
	"strconv"
	"strings"
	"sync"

	"github.com/ArjanM83/am-basisschool/internal/app"
	"github.com/ArjanM83/am-basisschool/internal/game"
	"github.com/ArjanM83/am-basisschool/internal/logging"
	"github.com/ArjanM83/am-basisschool/internal/store"
)

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(value)
}

func fail(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, store.ErrNotFound):
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "niet gevonden"})
	case errors.Is(err, store.ErrFinished):
		writeJSON(w, http.StatusConflict, map[string]string{"error": err.Error()})
	default:
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
	}
}

func readJSON(r *http.Request, v any) error {
	return json.NewDecoder(io.LimitReader(r.Body, 1<<20)).Decode(v)
}

func id(r *http.Request) (int64, error) {
	return strconv.ParseInt(r.PathValue("id"), 10, 64)
}

func exercise(r *http.Request) string {
	if e := r.URL.Query().Get("exercise"); e != "" {
		return e
	}
	return "tafels"
}

// Register adds the API routes to mux.
// OnChange, when set, is called after every finished round and after every
// change a parent makes (players, test settings, prizes); main hooks the
// backup operator in here. It must not block.
var OnChange func()

func changed() {
	if OnChange != nil {
		OnChange()
	}
}

func Register(mux *http.ServeMux, st *store.Store) {
	registerOuder(mux, st)
	mux.HandleFunc("GET /api/session", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, 200, map[string]string{"title": app.Title, "version": app.Version, "version_date": app.VersionDateLocal()})
	})
	mux.HandleFunc("GET /api/catalog", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, 200, map[string]any{"unicorns": game.Unicorns, "modes": game.Modes})
	})

	mux.HandleFunc("GET /api/players", func(w http.ResponseWriter, _ *http.Request) {
		ps, err := st.ListPlayers()
		if err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, 200, ps)
	})
	mux.HandleFunc("POST /api/players", func(w http.ResponseWriter, r *http.Request) {
		var in store.PlayerInput
		if err := readJSON(r, &in); err != nil {
			fail(w, err)
			return
		}
		p, err := st.CreatePlayer(in)
		if err != nil {
			fail(w, err)
			return
		}
		logging.Info("New player %d (%s, groep %d)", p.ID, p.Role, p.Groep)
		writeJSON(w, 201, p)
		changed()
	})
	mux.HandleFunc("GET /api/players/{id}", func(w http.ResponseWriter, r *http.Request) {
		pid, err := id(r)
		if err != nil {
			fail(w, err)
			return
		}
		p, err := st.GetPlayer(pid)
		if err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, 200, p)
	})
	mux.HandleFunc("PUT /api/players/{id}", func(w http.ResponseWriter, r *http.Request) {
		pid, err := id(r)
		if err != nil {
			fail(w, err)
			return
		}
		if !guard(st, w, r, pid) {
			return
		}
		var in store.PlayerInput
		if err := readJSON(r, &in); err != nil {
			fail(w, err)
			return
		}
		p, err := st.UpdatePlayer(pid, in)
		if err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, 200, p)
		changed()
	})
	mux.HandleFunc("PUT /api/players/{id}/prefs", func(w http.ResponseWriter, r *http.Request) {
		pid, err := id(r)
		if err != nil {
			fail(w, err)
			return
		}
		if !guard(st, w, r, pid) {
			return
		}
		body, err := io.ReadAll(io.LimitReader(r.Body, 1<<16))
		if err != nil {
			fail(w, err)
			return
		}
		if err := st.SetPrefs(pid, body); err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, 200, map[string]bool{"ok": true})
	})
	mux.HandleFunc("DELETE /api/players/{id}", func(w http.ResponseWriter, r *http.Request) {
		pid, err := id(r)
		if err != nil {
			fail(w, err)
			return
		}
		if !guard(st, w, r, pid) {
			return
		}
		if err := st.DeletePlayer(pid); err != nil {
			fail(w, err)
			return
		}
		logging.Info("Player %d deleted", pid)
		writeJSON(w, 200, map[string]bool{"ok": true})
		changed()
	})
	mux.HandleFunc("GET /api/players/{id}/progress", func(w http.ResponseWriter, r *http.Request) {
		pid, err := id(r)
		if err != nil {
			fail(w, err)
			return
		}
		p, err := st.Progress(pid, exercise(r))
		if err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, 200, p)
	})

	mux.HandleFunc("POST /api/rounds", func(w http.ResponseWriter, r *http.Request) {
		var in struct {
			PlayerID int64           `json:"player_id"`
			Exercise string          `json:"exercise"`
			Mode     string          `json:"mode"`
			Settings json.RawMessage `json:"settings"`
		}
		if err := readJSON(r, &in); err != nil {
			fail(w, err)
			return
		}
		if !guard(st, w, r, in.PlayerID) {
			return
		}
		rd, err := st.StartRound(in.PlayerID, in.Exercise, in.Mode, in.Settings)
		if err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, 201, rd)
	})
	mux.HandleFunc("POST /api/rounds/{id}/answers", func(w http.ResponseWriter, r *http.Request) {
		rid, err := id(r)
		if err != nil {
			fail(w, err)
			return
		}
		var in struct {
			Item  string `json:"item"`
			Given string `json:"given"`
			MS    int64  `json:"ms"`
		}
		if err := readJSON(r, &in); err != nil {
			fail(w, err)
			return
		}
		res, err := st.Answer(rid, in.Item, in.Given, in.MS)
		if err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, 200, res)
	})
	mux.HandleFunc("POST /api/rounds/{id}/finish", func(w http.ResponseWriter, r *http.Request) {
		rid, err := id(r)
		if err != nil {
			fail(w, err)
			return
		}
		res, err := st.FinishRound(rid)
		if err != nil {
			fail(w, err)
			return
		}
		logging.Info("Round %d finished: player %d, %s/%s, score %d, %d right, %d wrong, %d stars",
			rid, res.Round.PlayerID, res.Round.Exercise, res.Round.Mode, res.Round.Score, res.Round.Correct, res.Round.Mistakes, res.Round.Stars)
		writeJSON(w, 200, res)
		changed()
	})

	mux.HandleFunc("GET /api/scoreboard", func(w http.ResponseWriter, r *http.Request) {
		ex := exercise(r)
		modes := map[string][]store.Round{}
		for mode := range game.Modes {
			rounds, err := st.Rounds(0, ex, mode, "score", 10)
			if err != nil {
				fail(w, err)
				return
			}
			modes[mode] = rounds
		}
		totals, err := st.Totals(ex)
		if err != nil {
			fail(w, err)
			return
		}
		writeJSON(w, 200, map[string]any{"modes": modes, "players": totals})
	})

	// TEMPORARY, to find a flash that only shows on a phone: what the
	// browser saw (frontend lib/debug.ts) goes into the log. Remove with it.
	mux.HandleFunc("POST /api/debug", func(w http.ResponseWriter, r *http.Request) {
		body, _ := io.ReadAll(io.LimitReader(r.Body, 32<<10))
		for _, line := range strings.Split(string(body), "\n") {
			if line = strings.TrimSpace(line); line != "" {
				if len(line) > 300 {
					line = line[:300]
				}
				logging.Info("Client %s", line)
			}
		}
		writeJSON(w, 200, map[string]bool{"ok": true})
	})

	mux.HandleFunc("/api/", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "unknown endpoint"})
	})
}

// Frontend serves the built React app; unknown paths get index.html.
func Frontend(dist fs.FS) http.Handler {
	files := http.FileServerFS(dist)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		p := strings.TrimPrefix(path.Clean(r.URL.Path), "/")
		if p == "" {
			p = "index.html"
		}
		if _, err := fs.Stat(dist, p); err != nil {
			r = r.Clone(r.Context())
			r.URL.Path = "/"
			p = "index.html"
		}
		if p == "index.html" || strings.HasSuffix(p, ".webmanifest") {
			w.Header().Set("Cache-Control", "no-cache")
		} else if strings.HasPrefix(p, "assets/") {
			w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
		}
		files.ServeHTTP(w, r)
	})
}

// ---- gzip -------------------------------------------------------------------

var gzipPool = sync.Pool{New: func() any { return gzip.NewWriter(io.Discard) }}

type gzipWriter struct {
	http.ResponseWriter
	gz      *gzip.Writer
	decided bool
	use     bool
}

func compressible(ct string) bool {
	for _, t := range []string{"application/json", "text/", "application/javascript", "image/svg+xml", "application/manifest+json"} {
		if strings.HasPrefix(ct, t) {
			return true
		}
	}
	return false
}

func (g *gzipWriter) decide() {
	if g.decided {
		return
	}
	g.decided = true
	h := g.Header()
	if h.Get("Content-Encoding") == "" && compressible(h.Get("Content-Type")) {
		g.use = true
		h.Del("Content-Length")
		h.Set("Content-Encoding", "gzip")
		h.Add("Vary", "Accept-Encoding")
		g.gz = gzipPool.Get().(*gzip.Writer)
		g.gz.Reset(g.ResponseWriter)
	}
}

func (g *gzipWriter) WriteHeader(status int) {
	if status != http.StatusNotModified && status != http.StatusNoContent {
		g.decide()
	} else {
		g.decided = true
	}
	g.ResponseWriter.WriteHeader(status)
}

func (g *gzipWriter) Write(b []byte) (int, error) {
	if !g.decided {
		if g.Header().Get("Content-Type") == "" {
			g.Header().Set("Content-Type", http.DetectContentType(b))
		}
		g.decide()
	}
	if g.use {
		return g.gz.Write(b)
	}
	return g.ResponseWriter.Write(b)
}

func (g *gzipWriter) close() {
	if g.use {
		g.gz.Close()
		gzipPool.Put(g.gz)
	}
}

// Gzip compresses text answers for clients that accept it (not /mcp,
// which streams).
func Gzip(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !strings.Contains(r.Header.Get("Accept-Encoding"), "gzip") || strings.HasPrefix(r.URL.Path, "/mcp") {
			next.ServeHTTP(w, r)
			return
		}
		g := &gzipWriter{ResponseWriter: w}
		defer g.close()
		next.ServeHTTP(g, r)
	})
}
