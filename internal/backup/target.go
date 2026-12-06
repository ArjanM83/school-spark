package backup

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"strings"

	"github.com/ArjanM83/am-basisschool/internal/app"
	"github.com/ArjanM83/am-basisschool/internal/gdrive"
)

// errDisabled means AM_BACKUP_DIR=off and no Drive configuration.
var errDisabled = errors.New("backups are off (no settings/backup.json and AM_BACKUP_DIR=off)")

// target is where the backup files go: a Google Drive folder or a local
// folder.
type target interface {
	List() ([]gdrive.File, error)
	Put(name string, data []byte) error
	Delete(id string) error
	Label() string
}

// driveTarget is a Drive folder (settings/backup.json).
type driveTarget struct{ *gdrive.Client }

func (driveTarget) Label() string { return "Google Drive" }

// dirTarget is a local folder; a file's id is its name.
type dirTarget struct{ dir string }

func (d dirTarget) Label() string { return d.dir }

func (d dirTarget) List() ([]gdrive.File, error) {
	entries, err := os.ReadDir(d.dir)
	if errors.Is(err, os.ErrNotExist) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	var out []gdrive.File
	for _, e := range entries {
		if e.Type().IsRegular() {
			out = append(out, gdrive.File{ID: e.Name(), Name: e.Name()})
		}
	}
	return out, nil
}

// Put writes to a temporary file first and renames it, so a backup file is
// never half written.
func (d dirTarget) Put(name string, data []byte) error {
	if err := os.MkdirAll(d.dir, 0o755); err != nil {
		return err
	}
	tmp, err := os.CreateTemp(d.dir, ".tmp_"+name+"_*")
	if err != nil {
		return err
	}
	defer os.Remove(tmp.Name())
	if _, err := tmp.Write(data); err != nil {
		tmp.Close()
		return err
	}
	if err := tmp.Close(); err != nil {
		return err
	}
	return os.Rename(tmp.Name(), filepath.Join(d.dir, name))
}

func (d dirTarget) Delete(id string) error {
	return os.Remove(filepath.Join(d.dir, filepath.Base(id)))
}

// Dir is the local backup folder: AM_BACKUP_DIR, or Backups in the data
// dir. "off" (or "none") means no local backups.
func Dir() string {
	if v := strings.TrimSpace(os.Getenv("AM_BACKUP_DIR")); v != "" {
		return v
	}
	return app.Path("Backups")
}

// open picks the target: Google Drive when settings/backup.json is there,
// otherwise the local folder. A broken Drive configuration is an error, not
// a reason to fall back silently.
func open(ctx context.Context) (target, error) {
	c, err := gdrive.New(ctx)
	if err == nil {
		return driveTarget{c}, nil
	}
	if !errors.Is(err, gdrive.ErrNotConfigured) {
		return nil, err
	}
	switch d := Dir(); strings.ToLower(d) {
	case "off", "none":
		return nil, errDisabled
	default:
		return dirTarget{d}, nil
	}
}
