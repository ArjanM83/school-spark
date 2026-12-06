// Package logging writes "<data dir>/logs/AM Basisschool.log" and stdout,
// with the line format of the other AM apps:
// "YYYY-MM-DD HH:MM:SS,mmm - LEVEL - message".
package logging

import (
	"fmt"
	"io"
	"os"
	"sync"
	"time"

	"github.com/ArjanM83/am-basisschool/internal/app"
)

var (
	mu  sync.Mutex
	out io.Writer = os.Stdout
)

// Init opens the log file; on failure it keeps logging to stdout only.
func Init() {
	if err := os.MkdirAll(app.Path("logs"), 0o755); err != nil {
		return
	}
	f, err := os.OpenFile(app.Path("logs", app.Title+".log"), os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0o644)
	if err != nil {
		return
	}
	out = io.MultiWriter(os.Stdout, f)
}

func write(level, format string, args ...any) {
	mu.Lock()
	defer mu.Unlock()
	ts := time.Now().Format("2006-01-02 15:04:05.000")
	ts = ts[:19] + "," + ts[20:]
	fmt.Fprintf(out, "%s - %s - %s\n", ts, level, fmt.Sprintf(format, args...))
}

// Info logs an informational line.
func Info(format string, args ...any) { write("INFO", format, args...) }

// Warn logs a warning line.
func Warn(format string, args ...any) { write("WARNING", format, args...) }

// Error logs an error line.
func Error(format string, args ...any) { write("ERROR", format, args...) }
