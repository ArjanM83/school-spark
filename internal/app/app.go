// Package app holds process-wide configuration: the port, the data dir and
// the build version.
package app

import (
	"os"
	"path/filepath"
	"strings"
	"time"
)

// Title is the human readable application name.
const Title = "AM Basisschool"

// Version (short commit hash) and VersionDate (commit time, RFC 3339) are
// set at build time with -ldflags "-X ...app.Version=... -X ...app.VersionDate=...".
var (
	Version     = "dev"
	VersionDate = ""
)

// VersionDateLocal returns the commit time as "DD-MM-YYYY HH:MM" in local
// time, or "dev" for local builds.
func VersionDateLocal() string {
	t, err := time.Parse(time.RFC3339, VersionDate)
	if err != nil {
		return "dev"
	}
	return t.In(Location()).Format("02-01-2006 15:04")
}

func env(name, def string) string {
	if v := strings.TrimSpace(os.Getenv(name)); v != "" {
		return v
	}
	return def
}

// Port is the single HTTP port serving GUI, API and MCP.
func Port() string { return env("AM_PORT", "2062") }

// DataDir holds Database/ and logs/.
func DataDir() string { return env("AM_DATA_DIR", ".") }

// Path joins elements onto the data dir.
func Path(elem ...string) string {
	return filepath.Join(append([]string{DataDir()}, elem...)...)
}

// Location is the local time zone (Europe/Amsterdam unless AM_TIMEZONE says otherwise).
func Location() *time.Location {
	loc, err := time.LoadLocation(env("AM_TIMEZONE", "Europe/Amsterdam"))
	if err != nil {
		return time.UTC
	}
	return loc
}

// Now is the current local time; tests replace it.
var Now = func() time.Time { return time.Now().In(Location()) }

// TimeFormat is how moments are stored: local time, second precision.
const TimeFormat = "2006-01-02 15:04:05"
