// Command am-basisschool serves AM Basisschool, practice games for primary
// school: the React GUI, the JSON API and a read-only MCP server on one port.
package main

import (
	"context"
	"net/http"
	"os"
	"time"
	_ "time/tzdata" // the image needs no tzdata package for Europe/Amsterdam

	ambasisschool "github.com/ArjanM83/am-basisschool"
	"github.com/ArjanM83/am-basisschool/internal/api"
	"github.com/ArjanM83/am-basisschool/internal/app"
	"github.com/ArjanM83/am-basisschool/internal/backup"
	"github.com/ArjanM83/am-basisschool/internal/logging"
	"github.com/ArjanM83/am-basisschool/internal/mcpserver"
	"github.com/ArjanM83/am-basisschool/internal/store"
)

func main() {
	logging.Init()
	st, err := store.Open(app.Path("Database", "AM_DB.db"))
	if err != nil {
		logging.Error("database: %v", err)
		os.Exit(1)
	}
	defer st.Close()

	// Backups go to Google Drive (settings/backup.json) or else to a local
	// folder (AM_BACKUP_DIR); see internal/backup.
	bk := backup.New(st)
	api.OnChange = bk.RoundFinished
	go bk.Run(context.Background())

	mux := http.NewServeMux()
	api.Register(mux, st)
	mux.Handle("/mcp", mcpserver.Handler(st))
	mux.Handle("/", api.Frontend(ambasisschool.Frontend()))

	srv := &http.Server{
		Addr:              ":" + app.Port(),
		Handler:           api.Gzip(mux),
		ReadHeaderTimeout: 10 * time.Second,
	}
	logging.Info("%s %s (%s) listening on port %s, data dir %s", app.Title, app.Version, app.VersionDateLocal(), app.Port(), app.DataDir())
	if err := srv.ListenAndServe(); err != nil {
		logging.Error("server stopped: %v", err)
		os.Exit(1)
	}
}
