package backup

import (
	"archive/zip"
	"bytes"
	"context"
	"errors"
	"io"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/ArjanM83/am-basisschool/internal/app"
	"github.com/ArjanM83/am-basisschool/internal/store"
)

func TestKeep(t *testing.T) {
	loc := app.Location()
	now := time.Date(2027, 3, 20, 10, 0, 0, 0, loc)
	var names []string
	for d := time.Date(2026, 1, 1, 0, 0, 0, 0, loc); !d.After(now); d = d.AddDate(0, 0, 1) {
		if d.Day() == 1 && d.Month() == 6 {
			continue // no backup on 1 June: the 2nd is the first of that month
		}
		names = append(names, NameFor(d))
	}
	names = append(names, "notes.txt")
	keep := Keep(names, now)
	want := map[string]bool{
		"2027_03_20_AM_Basisschool.zip": true,  // today
		"2027_03_07_AM_Basisschool.zip": true,  // 14th day back
		"2027_03_06_AM_Basisschool.zip": false, // 15th day back
		"2027_03_01_AM_Basisschool.zip": true,  // first of this month
		"2026_06_02_AM_Basisschool.zip": true,  // earliest of June
		"2026_06_03_AM_Basisschool.zip": false,
		"2026_04_01_AM_Basisschool.zip": true,  // 12th month back
		"2026_03_01_AM_Basisschool.zip": false, // 13th month back
		"notes.txt":                     true,
	}
	for n, w := range want {
		if keep[n] != w {
			t.Errorf("keep[%s] = %v, want %v", n, keep[n], w)
		}
	}
}

func TestZip(t *testing.T) {
	dir := t.TempDir()
	st, err := store.Open(filepath.Join(dir, "AM_DB.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	if _, err := st.CreatePlayer(store.PlayerInput{Name: "Testkind", Groep: 4}); err != nil {
		t.Fatal(err)
	}
	data, err := Zip(st)
	if err != nil {
		t.Fatal(err)
	}
	zr, err := zip.NewReader(bytes.NewReader(data), int64(len(data)))
	if err != nil {
		t.Fatal(err)
	}
	if len(zr.File) != 1 || zr.File[0].Name != "Database/AM_DB.db" {
		t.Fatalf("zip content: %v", zr.File)
	}
	f, _ := zr.File[0].Open()
	db, _ := io.ReadAll(f)
	restored := filepath.Join(dir, "restored.db")
	if err := os.WriteFile(restored, db, 0o644); err != nil {
		t.Fatal(err)
	}
	st2, err := store.Open(restored)
	if err != nil {
		t.Fatal(err)
	}
	defer st2.Close()
	ps, err := st2.ListPlayers()
	if err != nil || len(ps) != 1 || ps[0].Name != "Testkind" {
		t.Fatalf("restored players: %v %v", ps, err)
	}
}

func TestLocalBackup(t *testing.T) {
	dir := t.TempDir()
	t.Setenv("AM_DATA_DIR", dir)
	t.Setenv("AM_BACKUP_DIR", "")
	st, err := store.Open(filepath.Join(dir, "Database", "AM_DB.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	bdir := filepath.Join(dir, "Backups")
	if err := os.MkdirAll(bdir, 0o755); err != nil {
		t.Fatal(err)
	}
	old := NameFor(app.Now().AddDate(0, 0, -20)) // not the first of its month in most cases
	first := NameFor(time.Date(app.Now().Year(), app.Now().Month(), 1, 0, 0, 0, 0, app.Location()))
	for _, n := range []string{old, first, "notes.txt"} {
		os.WriteFile(filepath.Join(bdir, n), []byte("x"), 0o644)
	}
	o := New(st)
	if err := o.Backup(context.Background(), true); err != nil {
		t.Fatal(err)
	}
	today := filepath.Join(bdir, NameFor(app.Now()))
	if fi, err := os.Stat(today); err != nil || fi.Size() < 100 {
		t.Fatalf("today's backup: %v", err)
	}
	keep := Keep([]string{old, first, NameFor(app.Now())}, app.Now())
	if _, err := os.Stat(filepath.Join(bdir, old)); (err == nil) != keep[old] {
		t.Fatalf("old backup kept=%v, want %v", err == nil, keep[old])
	}
	if _, err := os.Stat(filepath.Join(bdir, "notes.txt")); err != nil {
		t.Fatal("other files must stay")
	}
	entries, _ := os.ReadDir(bdir)
	for _, e := range entries {
		if strings.HasPrefix(e.Name(), ".tmp_") {
			t.Fatalf("temporary file left: %s", e.Name())
		}
	}

	t.Setenv("AM_BACKUP_DIR", "off")
	if err := o.Backup(context.Background(), true); !errors.Is(err, errDisabled) {
		t.Fatalf("AM_BACKUP_DIR=off: %v", err)
	}
}
