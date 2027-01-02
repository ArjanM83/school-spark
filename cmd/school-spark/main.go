// Command school-spark serves School Spark, practice games for primary
// school: the React GUI, the JSON API and a read-only MCP server on one port.
package main

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"time"
	_ "time/tzdata" // the image needs no tzdata package for Europe/Amsterdam

	schoolspark "github.com/ArjanM83/school-spark"
	"github.com/ArjanM83/school-spark/internal/api"
	"github.com/ArjanM83/school-spark/internal/app"
	"github.com/ArjanM83/school-spark/internal/backup"
	"github.com/ArjanM83/school-spark/internal/logging"
	"github.com/ArjanM83/school-spark/internal/mcpserver"
	"github.com/ArjanM83/school-spark/internal/store"
)

func main() {
	if len(os.Args) > 1 {
		os.Exit(command(os.Args[1:]))
	}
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
	mux.Handle("/", api.Frontend(schoolspark.Frontend()))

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

// command runs a command for the owner of the server and returns the exit
// code. It may run next to the server, with the same database:
//
//	school-spark pin-always <name> on|off
//
// sets whether a profile asks for its pin every time, without its pin.
func command(args []string) int {
	if len(args) != 3 || args[0] != "pin-always" || args[2] != "on" && args[2] != "off" {
		fmt.Fprintln(os.Stderr, "usage: school-spark pin-always <name> on|off")
		return 2
	}
	st, err := store.Open(app.Path("Database", "AM_DB.db"))
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		return 1
	}
	defer st.Close()
	p, err := st.FindPlayer(args[1])
	if err == nil && !p.Locked {
		err = fmt.Errorf("%s has no pin", p.Name)
	}
	if err == nil {
		err = st.SetPinAlways(p.ID, args[2] == "on")
	}
	if err == nil && args[2] == "on" {
		err = st.EndOtherSessions(p.ID, "")
	}
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		return 1
	}
	fmt.Printf("%s: pin-always %s\n", p.Name, args[2])
	return 0
}
