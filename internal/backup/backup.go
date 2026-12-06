// Package backup keeps copies of the database: in a Google Drive folder
// when settings/backup.json is there (and then nowhere else: the snapshot is
// made in the temp dir, zipped in memory, uploaded and removed), otherwise
// in a local folder (AM_BACKUP_DIR, default Backups in the data dir;
// "off" turns local backups off).
//
// One file per day, "YYYY_MM_DD_AM_Basisschool.zip" with Database/AM_DB.db
// inside. Shortly after every finished round today's file is replaced, so at
// most the last round is ever lost. Every hour the operator also makes
// today's file if it does not exist yet. Both keep the last 14 days and the
// first file of each of the last 12 months.
package backup

import (
	"archive/zip"
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"time"

	"github.com/ArjanM83/am-basisschool/internal/app"
	"github.com/ArjanM83/am-basisschool/internal/logging"
	"github.com/ArjanM83/am-basisschool/internal/store"
)

const (
	suffix   = "_AM_Basisschool.zip"
	keepDays = 14
	keepMons = 12
	// Delay is how long the operator waits after a finished round, so a
	// few rounds in a row give one upload.
	Delay = 20 * time.Second
)

// NameFor is the backup file name for a day.
func NameFor(t time.Time) string { return t.Format("2006_01_02") + suffix }

func dayOf(name string) (time.Time, bool) {
	if !strings.HasSuffix(name, suffix) {
		return time.Time{}, false
	}
	t, err := time.ParseInLocation("2006_01_02", strings.TrimSuffix(name, suffix), app.Location())
	return t, err == nil
}

// Zip makes a consistent snapshot of the database and returns it zipped.
func Zip(st *store.Store) ([]byte, error) {
	tmp := filepath.Join(os.TempDir(), fmt.Sprintf("am_basisschool_snapshot_%d.db", time.Now().UnixNano()))
	defer os.Remove(tmp)
	if err := st.Snapshot(tmp); err != nil {
		return nil, fmt.Errorf("database snapshot: %w", err)
	}
	in, err := os.Open(tmp)
	if err != nil {
		return nil, err
	}
	defer in.Close()
	var buf bytes.Buffer
	zw := zip.NewWriter(&buf)
	w, err := zw.CreateHeader(&zip.FileHeader{Name: "Database/AM_DB.db", Method: zip.Deflate, Modified: app.Now()})
	if err != nil {
		return nil, err
	}
	if _, err := io.Copy(w, in); err != nil {
		return nil, err
	}
	if err := zw.Close(); err != nil {
		return nil, err
	}
	return buf.Bytes(), nil
}

// Keep returns which of the names retention keeps on day now: the last
// keepDays days, and per month (of the last keepMons) the earliest file.
// Names that are not backup files are always kept.
func Keep(names []string, now time.Time) map[string]bool {
	keep := map[string]bool{}
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	firstOfMonth := map[string]string{}
	sorted := append([]string(nil), names...)
	sort.Strings(sorted)
	for _, n := range sorted {
		d, ok := dayOf(n)
		if !ok {
			keep[n] = true
			continue
		}
		if !d.Before(today.AddDate(0, 0, -(keepDays - 1))) {
			keep[n] = true
		}
		m := d.Format("2006-01")
		if _, seen := firstOfMonth[m]; !seen {
			firstOfMonth[m] = n
		}
	}
	oldest := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, now.Location()).AddDate(0, -(keepMons - 1), 0)
	for m, n := range firstOfMonth {
		if t, _ := time.ParseInLocation("2006-01", m, now.Location()); !t.Before(oldest) {
			keep[n] = true
		}
	}
	return keep
}

// Operator uploads the backups.
type Operator struct {
	st     *store.Store
	kick   chan struct{}
	mu     sync.Mutex
	warned bool
	where  string // the target of the last backup, to log a change once
}

// New returns an operator for the store.
func New(st *store.Store) *Operator {
	return &Operator{st: st, kick: make(chan struct{}, 1)}
}

// RoundFinished asks for a fresh backup of today (after Delay). It never
// blocks, so the game is not slowed down.
func (o *Operator) RoundFinished() {
	select {
	case o.kick <- struct{}{}:
	default:
	}
}

// Run is the operator loop: today's backup after finished rounds, and an
// hourly check that today's backup exists.
func (o *Operator) Run(ctx context.Context) {
	logging.Info("Backup Operator started")
	hourly := time.NewTicker(time.Hour)
	defer hourly.Stop()
	first := time.After(2 * time.Minute)
	for {
		select {
		case <-ctx.Done():
			return
		case <-o.kick:
			select {
			case <-ctx.Done():
				return
			case <-time.After(Delay):
			}
			// Rounds finished during the delay are in this backup too.
			select {
			case <-o.kick:
			default:
			}
			o.cycle(ctx, true)
		case <-first:
			o.cycle(ctx, false)
		case <-hourly.C:
			o.cycle(ctx, false)
		}
	}
}

func (o *Operator) cycle(ctx context.Context, replace bool) {
	defer func() {
		if r := recover(); r != nil {
			logging.Error("Backup Operator cycle crashed: %v", r)
		}
	}()
	if err := o.Backup(ctx, replace); err != nil {
		if errors.Is(err, errDisabled) {
			o.mu.Lock()
			if !o.warned {
				logging.Warn("Backup: %v; no backup made", err)
				o.warned = true
			}
			o.mu.Unlock()
			return
		}
		logging.Error("Backup failed: %v", err)
	}
}

// Backup puts today's backup in Drive or the local folder and removes old
// ones. Without replace an existing file for today is left as it is.
func (o *Operator) Backup(ctx context.Context, replace bool) error {
	c, err := open(ctx)
	if err != nil {
		return err
	}
	o.mu.Lock()
	if c.Label() != o.where {
		logging.Info("Backups go to %s", c.Label())
		o.where = c.Label()
	}
	o.mu.Unlock()
	files, err := c.List()
	if err != nil {
		return err
	}
	now := app.Now()
	name := NameFor(now)
	exists := false
	names := make([]string, 0, len(files))
	for _, f := range files {
		names = append(names, f.Name)
		if f.Name == name {
			exists = true
		}
	}
	if !exists || replace {
		data, err := Zip(o.st)
		if err != nil {
			return err
		}
		if err := c.Put(name, data); err != nil {
			return err
		}
		logging.Info("Backup in %s: %s (%d bytes)", c.Label(), name, len(data))
		if !exists {
			names = append(names, name)
		}
	}
	keep := Keep(names, now)
	for _, f := range files {
		if !keep[f.Name] {
			if err := c.Delete(f.ID); err != nil {
				logging.Error("Backup: deleting old %s failed: %v", f.Name, err)
				continue
			}
			logging.Info("Backup: deleted old %s", f.Name)
		}
	}
	return nil
}
