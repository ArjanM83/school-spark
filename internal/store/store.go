// Package store keeps players, rounds and answers in SQLite
// (Database/AM_DB.db in the data dir).
//
// The schema is versioned with PRAGMA user_version; add a step to
// migrations to change it, never edit an existing step.
package store

import (
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	mrand "math/rand/v2"
	"os"
	"path/filepath"
	"slices"
	"strconv"
	"strings"
	"sync"
	"time"

	_ "modernc.org/sqlite"

	"github.com/ArjanM83/school-spark/internal/app"
	"github.com/ArjanM83/school-spark/internal/game"
)

// ErrNotFound is returned for an unknown (or deleted) player or round.
var ErrNotFound = errors.New("not found")

// Store is the database.
type Store struct {
	db *sql.DB
	mu sync.Mutex // serialises writes that read-then-write (answers, finish)
}

var migrations = []string{
	`CREATE TABLE players (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL,
		groep INTEGER NOT NULL DEFAULT 4,
		avatar TEXT NOT NULL DEFAULT 'sterretje',
		prefs TEXT NOT NULL DEFAULT '{}',
		created TEXT NOT NULL,
		deleted INTEGER NOT NULL DEFAULT 0
	);
	CREATE TABLE rounds (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		player_id INTEGER NOT NULL REFERENCES players(id),
		subject TEXT NOT NULL,
		exercise TEXT NOT NULL,
		mode TEXT NOT NULL,
		settings TEXT NOT NULL DEFAULT '{}',
		started TEXT NOT NULL,
		finished TEXT,
		score INTEGER NOT NULL DEFAULT 0,
		correct INTEGER NOT NULL DEFAULT 0,
		mistakes INTEGER NOT NULL DEFAULT 0,
		best_streak INTEGER NOT NULL DEFAULT 0,
		stars INTEGER NOT NULL DEFAULT 0,
		duration_ms INTEGER NOT NULL DEFAULT 0
	);
	CREATE INDEX rounds_player ON rounds(player_id, exercise, mode);
	CREATE TABLE answers (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		round_id INTEGER NOT NULL REFERENCES rounds(id),
		player_id INTEGER NOT NULL REFERENCES players(id),
		exercise TEXT NOT NULL,
		item TEXT NOT NULL,
		given TEXT NOT NULL,
		correct INTEGER NOT NULL,
		ms INTEGER NOT NULL,
		points INTEGER NOT NULL,
		at TEXT NOT NULL
	);
	CREATE INDEX answers_player ON answers(player_id, exercise);
	CREATE INDEX answers_round ON answers(round_id);
	CREATE TABLE unicorns (
		player_id INTEGER NOT NULL REFERENCES players(id),
		unicorn TEXT NOT NULL,
		unlocked TEXT NOT NULL,
		PRIMARY KEY (player_id, unicorn)
	);`,
	// 2: parent profiles with a pin, test results, settings and prizes.
	`ALTER TABLE players ADD COLUMN role TEXT NOT NULL DEFAULT 'kind';
	ALTER TABLE players ADD COLUMN pin TEXT NOT NULL DEFAULT '';
	ALTER TABLE rounds ADD COLUMN passed INTEGER;
	CREATE TABLE settings (
		key TEXT PRIMARY KEY,
		value TEXT NOT NULL
	);
	CREATE TABLE prizes (
		toets TEXT PRIMARY KEY,
		title TEXT NOT NULL DEFAULT '',
		image BLOB,
		mime TEXT NOT NULL DEFAULT '',
		updated TEXT NOT NULL
	);`,
	// 3: pin sessions in the database, so an opened pin profile stays open
	// on a device for months and over a restart (see sessions.go).
	`CREATE TABLE sessions (
		token TEXT PRIMARY KEY,
		player_id INTEGER NOT NULL REFERENCES players(id),
		created INTEGER NOT NULL,
		used INTEGER NOT NULL
	);
	CREATE INDEX sessions_player ON sessions(player_id);`,
	// 4: no times in a maze any more (game.Timed), also not of the mazes
	// that were played before.
	`UPDATE answers SET ms = 0 WHERE round_id IN (SELECT id FROM rounds WHERE mode = 'doolhof');`,
	// 5: answers with a missing digit do not count (slips.go). They have a
	// table of their own, so nothing that reads answers sees them.
	`CREATE TABLE IF NOT EXISTS slips (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		round_id INTEGER NOT NULL REFERENCES rounds(id),
		player_id INTEGER NOT NULL REFERENCES players(id),
		exercise TEXT NOT NULL,
		item TEXT NOT NULL,
		given TEXT NOT NULL,
		ms INTEGER NOT NULL,
		at TEXT NOT NULL
	);
	CREATE INDEX IF NOT EXISTS slips_round ON slips(round_id);`,
	// 6: a profile that asks for its pin every time (sessions.go).
	`ALTER TABLE players ADD COLUMN pin_always INTEGER NOT NULL DEFAULT 0;`,
}

// migrationCode is the part of a migration that needs more than SQL, by the
// number of the step. It runs after the SQL, in the same transaction.
var migrationCode = map[int]func(*sql.Tx) error{5: moveSlips}

// Open opens (and if needed creates or migrates) the database.
func Open(path string) (*Store, error) {
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return nil, err
	}
	db, err := sql.Open("sqlite", "file:"+path+"?_pragma=busy_timeout(5000)&_pragma=journal_mode(WAL)&_pragma=foreign_keys(1)")
	if err != nil {
		return nil, err
	}
	db.SetMaxOpenConns(1)
	var version int
	if err := db.QueryRow("PRAGMA user_version").Scan(&version); err != nil {
		db.Close()
		return nil, err
	}
	for i := version; i < len(migrations); i++ {
		tx, err := db.Begin()
		if err != nil {
			db.Close()
			return nil, err
		}
		if _, err := tx.Exec(migrations[i]); err != nil {
			tx.Rollback()
			db.Close()
			return nil, fmt.Errorf("migration %d: %w", i+1, err)
		}
		if code := migrationCode[i+1]; code != nil {
			if err := code(tx); err != nil {
				tx.Rollback()
				db.Close()
				return nil, fmt.Errorf("migration %d: %w", i+1, err)
			}
		}
		if _, err := tx.Exec(fmt.Sprintf("PRAGMA user_version = %d", i+1)); err != nil {
			tx.Rollback()
			db.Close()
			return nil, err
		}
		if err := tx.Commit(); err != nil {
			db.Close()
			return nil, err
		}
	}
	return &Store{db: db}, nil
}

// Close closes the database.
func (s *Store) Close() error { return s.db.Close() }

// Snapshot writes a consistent copy of the database to dst (VACUUM INTO),
// including what is still in the WAL file. Readers and writers keep working.
func (s *Store) Snapshot(dst string) error {
	os.Remove(dst)
	_, err := s.db.Exec("VACUUM INTO ?", dst)
	return err
}

func now() string { return app.Now().Format(app.TimeFormat) }

// ---- players ----------------------------------------------------------------

// Roles of a player. A parent ("ouder") has a pin, plays on its own and
// is left out of the scoreboard; with the pin it sees how the children do.
const (
	RoleChild  = "kind"
	RoleParent = "ouder"
)

// Player is a child (or grown-up) who plays.
type Player struct {
	ID     int64  `json:"id"`
	Name   string `json:"name"`
	Role   string `json:"role"`
	Locked bool   `json:"locked"` // has a pin
	// PinAlways: the pin is asked every time the profile is opened, and not
	// once per device.
	PinAlways bool            `json:"pin_always"`
	Groep     int             `json:"groep"`
	Avatar    string          `json:"avatar"`
	Prefs     json.RawMessage `json:"prefs"`
	Created   string          `json:"created"`
	Stars     int             `json:"stars"`
	Unicorns  []string        `json:"unicorns"`
	Rounds    int             `json:"rounds"`
}

// PlayerInput is what can be set on a player.
type PlayerInput struct {
	Name string `json:"name"`
	Role string `json:"role,omitempty"`
	Pin  string `json:"pin,omitempty"` // only to set or change it
	// PinAlways is Player.PinAlways; nil leaves it as it is.
	PinAlways *bool           `json:"pin_always,omitempty"`
	Groep     int             `json:"groep"`
	Avatar    string          `json:"avatar"`
	Prefs     json.RawMessage `json:"prefs,omitempty"`
}

func (in *PlayerInput) clean() error {
	in.Name = strings.TrimSpace(in.Name)
	if in.Name == "" || len([]rune(in.Name)) > 30 {
		return errors.New("een naam is nodig (hooguit 30 tekens)")
	}
	if in.Role == "" {
		in.Role = RoleChild
	}
	if in.Role != RoleChild && in.Role != RoleParent {
		return errors.New("onbekende rol")
	}
	in.Pin = strings.TrimSpace(in.Pin)
	if in.Pin != "" && !validPin(in.Pin) {
		return errors.New("een pincode is 4 tot 8 cijfers")
	}
	if in.Role == RoleParent {
		in.Groep = 0
	} else if in.Groep < 1 || in.Groep > 8 {
		return errors.New("groep moet tussen 1 en 8 liggen")
	}
	if _, ok := game.UnicornByKey(in.Avatar); !ok {
		in.Avatar = game.Unicorns[0].Key
	}
	if len(in.Prefs) > 0 && !json.Valid(in.Prefs) {
		return errors.New("prefs is geen geldige JSON")
	}
	return nil
}

// ListPlayers returns every player that is not deleted, oldest first.
func (s *Store) ListPlayers() ([]Player, error) {
	rows, err := s.db.Query(`SELECT id FROM players WHERE deleted = 0 ORDER BY id`)
	if err != nil {
		return nil, err
	}
	var ids []int64
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			rows.Close()
			return nil, err
		}
		ids = append(ids, id)
	}
	rows.Close()
	players := []Player{}
	for _, id := range ids {
		p, err := s.GetPlayer(id)
		if err != nil {
			return nil, err
		}
		players = append(players, p)
	}
	return players, nil
}

// GetPlayer returns one player with stars, unicorns and round count.
func (s *Store) GetPlayer(id int64) (Player, error) {
	var p Player
	var prefs string
	err := s.db.QueryRow(`SELECT id, name, role, pin <> '', pin_always, groep, avatar, prefs, created FROM players WHERE id = ? AND deleted = 0`, id).
		Scan(&p.ID, &p.Name, &p.Role, &p.Locked, &p.PinAlways, &p.Groep, &p.Avatar, &prefs, &p.Created)
	if errors.Is(err, sql.ErrNoRows) {
		return p, ErrNotFound
	}
	if err != nil {
		return p, err
	}
	p.Prefs = json.RawMessage(prefs)
	if err := s.db.QueryRow(`SELECT COALESCE(SUM(stars), 0), COUNT(*) FROM rounds WHERE player_id = ? AND finished IS NOT NULL AND correct + mistakes > 0`, id).
		Scan(&p.Stars, &p.Rounds); err != nil {
		return p, err
	}
	p.Unicorns, err = s.unlocked(id)
	return p, err
}

// FindPlayer finds a player by name (case-insensitive).
func (s *Store) FindPlayer(name string) (Player, error) {
	var id int64
	err := s.db.QueryRow(`SELECT id FROM players WHERE deleted = 0 AND lower(name) = lower(?) ORDER BY id LIMIT 1`, strings.TrimSpace(name)).Scan(&id)
	if errors.Is(err, sql.ErrNoRows) {
		return Player{}, ErrNotFound
	}
	if err != nil {
		return Player{}, err
	}
	return s.GetPlayer(id)
}

// CreatePlayer adds a player; the first unicorn is unlocked right away.
func (s *Store) CreatePlayer(in PlayerInput) (Player, error) {
	if err := in.clean(); err != nil {
		return Player{}, err
	}
	if len(in.Prefs) == 0 {
		in.Prefs = json.RawMessage("{}")
	}
	pin := ""
	if in.Pin != "" {
		pin = hashPin(in.Pin)
	} else if in.Role == RoleParent {
		return Player{}, errors.New("een ouderprofiel heeft een pincode nodig")
	}
	s.mu.Lock()
	res, err := s.db.Exec(`INSERT INTO players (name, role, pin, pin_always, groep, avatar, prefs, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
		in.Name, in.Role, pin, in.PinAlways != nil && *in.PinAlways, in.Groep, in.Avatar, string(in.Prefs), now())
	if err != nil {
		s.mu.Unlock()
		return Player{}, err
	}
	id, _ := res.LastInsertId()
	_, err = s.unlock(id, 0)
	s.mu.Unlock()
	if err != nil {
		return Player{}, err
	}
	return s.GetPlayer(id)
}

// UpdatePlayer changes name, groep, avatar and (when given) prefs. An
// avatar must be a unicorn the player has unlocked.
func (s *Store) UpdatePlayer(id int64, in PlayerInput) (Player, error) {
	cur, err := s.GetPlayer(id)
	if err != nil {
		return Player{}, err
	}
	in.Role = cur.Role // the role never changes
	if err := in.clean(); err != nil {
		return Player{}, err
	}
	if in.Pin != "" {
		if _, err := s.db.Exec(`UPDATE players SET pin = ? WHERE id = ?`, hashPin(in.Pin), id); err != nil {
			return Player{}, err
		}
	}
	if in.PinAlways != nil {
		if err := s.SetPinAlways(id, *in.PinAlways); err != nil {
			return Player{}, err
		}
	}
	if !contains(cur.Unicorns, in.Avatar) {
		in.Avatar = cur.Avatar
	}
	prefs := string(cur.Prefs)
	if len(in.Prefs) > 0 {
		prefs = string(in.Prefs)
	}
	if _, err := s.db.Exec(`UPDATE players SET name = ?, groep = ?, avatar = ?, prefs = ? WHERE id = ?`,
		in.Name, in.Groep, in.Avatar, prefs, id); err != nil {
		return Player{}, err
	}
	return s.GetPlayer(id)
}

// CheckPin reports whether pin is the pin of a player with a pin.
func (s *Store) CheckPin(id int64, pin string) (bool, error) {
	var stored string
	err := s.db.QueryRow(`SELECT pin FROM players WHERE id = ? AND deleted = 0`, id).Scan(&stored)
	if errors.Is(err, sql.ErrNoRows) {
		return false, ErrNotFound
	}
	if err != nil || stored == "" {
		return false, err
	}
	salt, sum, ok := strings.Cut(stored, ":")
	if !ok {
		return false, nil
	}
	h := sha256.Sum256([]byte(salt + strings.TrimSpace(pin)))
	return subtle.ConstantTimeCompare([]byte(hex.EncodeToString(h[:])), []byte(sum)) == 1, nil
}

func validPin(pin string) bool {
	if len(pin) < 4 || len(pin) > 8 {
		return false
	}
	for _, r := range pin {
		if r < '0' || r > '9' {
			return false
		}
	}
	return true
}

// hashPin stores a pin as "salt:sha256(salt+pin)". A pin of a few digits is
// no secret against someone with the database; it only keeps children out
// of the parent profile.
func hashPin(pin string) string {
	b := make([]byte, 8)
	rand.Read(b)
	salt := hex.EncodeToString(b)
	h := sha256.Sum256([]byte(salt + pin))
	return salt + ":" + hex.EncodeToString(h[:])
}

// SetPrefs replaces only the prefs of a player.
func (s *Store) SetPrefs(id int64, prefs json.RawMessage) error {
	if !json.Valid(prefs) {
		return errors.New("prefs is geen geldige JSON")
	}
	res, err := s.db.Exec(`UPDATE players SET prefs = ? WHERE id = ? AND deleted = 0`, string(prefs), id)
	if err != nil {
		return err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return ErrNotFound
	}
	return nil
}

// DeletePlayer hides a player; rounds and answers stay in the database.
func (s *Store) DeletePlayer(id int64) error {
	res, err := s.db.Exec(`UPDATE players SET deleted = 1 WHERE id = ? AND deleted = 0`, id)
	if err != nil {
		return err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return ErrNotFound
	}
	return nil
}

func (s *Store) unlocked(playerID int64) ([]string, error) {
	rows, err := s.db.Query(`SELECT unicorn FROM unicorns WHERE player_id = ?`, playerID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	have := map[string]bool{}
	for rows.Next() {
		var k string
		if err := rows.Scan(&k); err != nil {
			return nil, err
		}
		have[k] = true
	}
	keys := []string{}
	for _, u := range game.Unicorns { // in catalogue order
		if have[u.Key] {
			keys = append(keys, u.Key)
		}
	}
	return keys, rows.Err()
}

// unlock stores every unicorn that stars unlock and returns the new ones.
func (s *Store) unlock(playerID int64, stars int) ([]string, error) {
	have, err := s.unlocked(playerID)
	if err != nil {
		return nil, err
	}
	var fresh []string
	for _, k := range game.UnlockedBy(stars) {
		if contains(have, k) {
			continue
		}
		if _, err := s.db.Exec(`INSERT INTO unicorns (player_id, unicorn, unlocked) VALUES (?, ?, ?)`, playerID, k, now()); err != nil {
			return nil, err
		}
		fresh = append(fresh, k)
	}
	return fresh, nil
}

func contains(list []string, v string) bool {
	for _, x := range list {
		if x == v {
			return true
		}
	}
	return false
}

// ---- rounds -----------------------------------------------------------------

// Round is one game.
type Round struct {
	ID         int64           `json:"id"`
	PlayerID   int64           `json:"player_id"`
	PlayerName string          `json:"player_name,omitempty"`
	Subject    string          `json:"subject"`
	Exercise   string          `json:"exercise"`
	Mode       string          `json:"mode"`
	Settings   json.RawMessage `json:"settings"`
	Started    string          `json:"started"`
	Finished   *string         `json:"finished"`
	Score      int             `json:"score"`
	Correct    int             `json:"correct"`
	Mistakes   int             `json:"mistakes"`
	BestStreak int             `json:"best_streak"`
	Stars      int             `json:"stars"`
	DurationMS int64           `json:"duration_ms"`
	// AvgMS is the average time of the right answers in the round.
	AvgMS int64 `json:"avg_ms"`
	// Passed is set for a finished test (toets) only.
	Passed *bool `json:"passed"`
}

const roundCols = `r.id, r.player_id, p.name, r.subject, r.exercise, r.mode, r.settings, r.started, r.finished, r.score, r.correct, r.mistakes, r.best_streak, r.stars, r.duration_ms,
	COALESCE((SELECT CAST(AVG(a.ms) AS INTEGER) FROM answers a WHERE a.round_id = r.id AND a.correct = 1), 0), r.passed`

func scanRound(sc interface{ Scan(...any) error }) (Round, error) {
	var r Round
	var settings string
	err := sc.Scan(&r.ID, &r.PlayerID, &r.PlayerName, &r.Subject, &r.Exercise, &r.Mode, &settings, &r.Started, &r.Finished,
		&r.Score, &r.Correct, &r.Mistakes, &r.BestStreak, &r.Stars, &r.DurationMS, &r.AvgMS, &r.Passed)
	r.Settings = json.RawMessage(settings)
	return r, err
}

// StartRound begins a round for a player.
func (s *Store) StartRound(playerID int64, exercise, mode string, settings json.RawMessage) (Round, error) {
	ex, ok := game.Exercises[exercise]
	if !ok {
		return Round{}, fmt.Errorf("onbekende oefening %q", exercise)
	}
	if _, ok := game.Modes[mode]; !ok {
		return Round{}, fmt.Errorf("onbekende spelvorm %q", mode)
	}
	if len(settings) == 0 {
		settings = json.RawMessage("{}")
	}
	if !json.Valid(settings) {
		return Round{}, errors.New("settings is geen geldige JSON")
	}
	p, err := s.GetPlayer(playerID)
	if err != nil {
		return Round{}, err
	}
	// The tables that are still closed for this player (LockedTables).
	locked, err := s.LockedTables(p, exercise)
	if err != nil {
		return Round{}, err
	}
	if !game.IsTest(mode) {
		var in struct {
			Tables []int `json:"tables"`
		}
		json.Unmarshal(settings, &in)
		for _, tb := range in.Tables {
			if key, ok := locked[strconv.Itoa(tb)]; ok {
				return Round{}, tableClosed(tb, key)
			}
		}
	}
	rnd := mrand.New(mrand.NewPCG(uint64(time.Now().UnixNano()), uint64(playerID)))
	switch {
	case game.IsToets(mode):
		t, err := s.Toets(mode)
		if err != nil {
			return Round{}, err
		}
		// A child first earns the sneldiploma of every table of the test.
		stands, err := s.DiplomaStands(playerID, exercise)
		if err != nil {
			return Round{}, err
		}
		var passed int
		if err := s.db.QueryRow(`SELECT COUNT(*) FROM rounds WHERE player_id = ? AND exercise = ? AND mode = ? AND passed = 1`, playerID, exercise, mode).Scan(&passed); err != nil {
			return Round{}, err
		}
		if locked, have, need := toetsLock(p, t, stands, passed > 0); locked {
			return Round{}, fmt.Errorf("haal eerst alle sneldiploma's van deze toets (je hebt er %d van de %d)", have, need)
		}
		settings, _ = json.Marshal(ToetsSettings{Sums: t.Sums(rnd), LimitMS: t.LimitMS, MaxMistakes: t.MaxMistakes})
	case game.IsDiploma(mode):
		var in struct {
			Table int `json:"table"`
		}
		json.Unmarshal(settings, &in)
		if in.Table < 1 || in.Table > 10 {
			return Round{}, errors.New("kies een tafel van 1 tot en met 10")
		}
		d, err := s.Diploma(mode)
		if err != nil {
			return Round{}, err
		}
		if key, ok := locked[strconv.Itoa(in.Table)]; ok {
			return Round{}, tableClosed(in.Table, key)
		}
		if p.Role != RoleParent {
			stands, err := s.DiplomaStands(playerID, exercise)
			if err != nil {
				return Round{}, err
			}
			// The sneldiploma of a table comes after its (untimed) diploma.
			if i := slices.Index(game.DiplomaKeys, mode); i > 0 && stands[game.DiplomaKeys[i-1]][strconv.Itoa(in.Table)].PassedAt == "" {
				return Round{}, fmt.Errorf("haal eerst het tafeldiploma van de tafel van %d", in.Table)
			}
			// After a few attempts in a row the child practises first.
			if left := stands[mode][strconv.Itoa(in.Table)].PractiseLeft; left > 0 {
				return Round{}, fmt.Errorf("oefen eerst de tafel van %d in een spel (nog %d %s goed)", in.Table, left, map[bool]string{true: "som", false: "sommen"}[left == 1])
			}
		}
		settings, _ = json.Marshal(ToetsSettings{Table: in.Table, Sums: game.DiplomaSums(in.Table, rnd), LimitMS: d.LimitMS, MaxMistakes: d.MaxMistakes})
	case game.IsStory(mode):
		var in struct {
			Story string `json:"story"`
		}
		json.Unmarshal(settings, &in)
		if !game.StoryKey(in.Story) {
			return Round{}, errors.New("kies een verhaal")
		}
	case mode == game.MazeMode:
		var in struct {
			Level int `json:"level"`
		}
		json.Unmarshal(settings, &in)
		if in.Level < 1 {
			return Round{}, errors.New("het doolhof heeft geen nummer")
		}
	}
	res, err := s.db.Exec(`INSERT INTO rounds (player_id, subject, exercise, mode, settings, started) VALUES (?, ?, ?, ?, ?, ?)`,
		playerID, ex.Subject, exercise, mode, string(settings), now())
	if err != nil {
		return Round{}, err
	}
	id, _ := res.LastInsertId()
	return s.GetRound(id)
}

// GetRound returns one round.
func (s *Store) GetRound(id int64) (Round, error) {
	r, err := scanRound(s.db.QueryRow(`SELECT `+roundCols+` FROM rounds r JOIN players p ON p.id = r.player_id WHERE r.id = ?`, id))
	if errors.Is(err, sql.ErrNoRows) {
		return r, ErrNotFound
	}
	return r, err
}

// AnswerResult is what the game shows after an answer.
type AnswerResult struct {
	Correct  bool   `json:"correct"`
	Expected string `json:"expected"`
	Points   int    `json:"points"`
	Streak   int    `json:"streak"`
	Score    int    `json:"score"`
	// Slip: a digit was missing (game.MissingDigit); the answer does not count.
	Slip bool `json:"slip,omitempty"`
}

// ErrFinished is returned when answering in a finished round.
var ErrFinished = errors.New("deze ronde is al klaar")

// Answer checks and stores an answer in a running round.
func (s *Store) Answer(roundID int64, item, given string, ms int64) (AnswerResult, error) {
	return s.AnswerOnce(roundID, item, given, ms, 0)
}

// AnswerOnce is Answer for a browser that sends an answer again when the
// network failed: seq is the number of the answer in the round (1 for the
// first; 0: not given), and an answer that is stored already is not stored
// twice. An answer with a missing digit does not count and goes to the
// table slips. The game does not send one (it asks for the digit), but a
// page that was opened before that rule may.
func (s *Store) AnswerOnce(roundID int64, item, given string, ms int64, seq int) (AnswerResult, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	r, err := s.GetRound(roundID)
	if err != nil {
		return AnswerResult{}, err
	}
	if r.Finished != nil {
		return AnswerResult{}, ErrFinished
	}
	ex := game.Exercises[r.Exercise]
	correct, expected, ok := ex.Check(item, given)
	if !ok {
		return AnswerResult{}, fmt.Errorf("ongeldige som %q", item)
	}
	if game.Timed(r.Mode) {
		ms = min(max(ms, 1), 10*60*1000)
	} else {
		ms = 0 // no time
	}
	limit := limitMS(r.Mode, string(r.Settings))
	if limit > 0 && ms > int64(limit) {
		correct = false // too late counts as wrong
	}
	streak, score, err := s.roundState(roundID)
	if err != nil {
		return AnswerResult{}, err
	}
	if seq > 0 {
		var have int
		if err := s.db.QueryRow(`SELECT (SELECT COUNT(*) FROM answers WHERE round_id = ?1) + (SELECT COUNT(*) FROM slips WHERE round_id = ?1)`, roundID).Scan(&have); err != nil {
			return AnswerResult{}, err
		}
		if have >= seq {
			return AnswerResult{Correct: correct, Expected: expected, Streak: streak, Score: score}, nil
		}
	}
	if limit == 0 && game.MissingDigit(given, expected) {
		if _, err := s.db.Exec(`INSERT INTO slips (round_id, player_id, exercise, item, given, ms, at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
			roundID, r.PlayerID, r.Exercise, item, strings.TrimSpace(given), ms, now()); err != nil {
			return AnswerResult{}, err
		}
		return AnswerResult{Slip: true, Expected: expected, Streak: streak, Score: score}, nil
	}
	if correct {
		streak++
	} else {
		streak = 0
	}
	points := game.Points(correct, ms, streak)
	if _, err := s.db.Exec(`INSERT INTO answers (round_id, player_id, exercise, item, given, correct, ms, points, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		roundID, r.PlayerID, r.Exercise, item, strings.TrimSpace(given), correct, ms, points, now()); err != nil {
		return AnswerResult{}, err
	}
	return AnswerResult{Correct: correct, Expected: expected, Points: points, Streak: streak, Score: score + points}, nil
}

// roundState returns the current streak and score of a round.
func (s *Store) roundState(roundID int64) (streak, score int, err error) {
	rows, err := s.db.Query(`SELECT correct, points FROM answers WHERE round_id = ? ORDER BY id`, roundID)
	if err != nil {
		return 0, 0, err
	}
	defer rows.Close()
	for rows.Next() {
		var c bool
		var p int
		if err := rows.Scan(&c, &p); err != nil {
			return 0, 0, err
		}
		score += p
		if c {
			streak++
		} else {
			streak = 0
		}
	}
	return streak, score, rows.Err()
}

// FinishResult is what the game shows at the end of a round.
type FinishResult struct {
	Round       Round    `json:"round"`
	PrevBest    int      `json:"prev_best"`
	Record      bool     `json:"record"`
	TotalStars  int      `json:"total_stars"`
	NewUnicorns []string `json:"new_unicorns"`
	NextUnicorn *struct {
		Key  string `json:"key"`
		Need int    `json:"need"`
	} `json:"next_unicorn"`
	// PractiseLeft: after this diploma attempt the child first practises
	// (DiplomaStand.PractiseLeft); 0 when it may try again at once.
	PractiseLeft int `json:"practise_left"`
}

// FinishRound closes a round: totals, stars, record and new unicorns.
// Finishing twice returns the same result without new unicorns.
func (s *Store) FinishRound(roundID int64) (FinishResult, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	r, err := s.GetRound(roundID)
	if err != nil {
		return FinishResult{}, err
	}
	var res FinishResult
	if r.Finished == nil {
		rows, err := s.db.Query(`SELECT correct, points, ms FROM answers WHERE round_id = ? ORDER BY id`, roundID)
		if err != nil {
			return res, err
		}
		streak := 0
		var totalMS int64
		for rows.Next() {
			var c bool
			var p int
			var ms int64
			if err := rows.Scan(&c, &p, &ms); err != nil {
				rows.Close()
				return res, err
			}
			totalMS += ms
			r.Score += p
			if c {
				r.Correct++
				streak++
				r.BestStreak = max(r.BestStreak, streak)
			} else {
				r.Mistakes++
				streak = 0
			}
		}
		rows.Close()
		r.Stars = game.Stars(r.Mode, r.Correct, r.Mistakes)
		var passed any
		if game.IsTest(r.Mode) {
			var ts ToetsSettings
			json.Unmarshal(r.Settings, &ts)
			ok := len(ts.Sums) > 0 && r.Correct+r.Mistakes >= len(ts.Sums) && r.Mistakes <= ts.MaxMistakes
			r.Passed = &ok
			passed = ok
			r.Stars = game.ToetsStars(ok, r.Correct, len(ts.Sums))
		}
		// A perfect round earns the superster on top of its three stars.
		if n := int64(r.Correct + r.Mistakes); n > 0 && game.Super(r.Mode, r.Stars, r.Correct, r.Mistakes, totalMS/n) {
			r.Stars = game.MaxStars
		}
		started, _ := time.ParseInLocation(app.TimeFormat, r.Started, app.Location())
		r.DurationMS = app.Now().Sub(started).Milliseconds()
		fin := now()
		r.Finished = &fin
		if _, err := s.db.Exec(`UPDATE rounds SET finished = ?, score = ?, correct = ?, mistakes = ?, best_streak = ?, stars = ?, duration_ms = ?, passed = ? WHERE id = ?`,
			fin, r.Score, r.Correct, r.Mistakes, r.BestStreak, r.Stars, r.DurationMS, passed, roundID); err != nil {
			return res, err
		}
	}
	res.Round = r
	if game.IsDiploma(r.Mode) && r.Passed != nil && !*r.Passed {
		var ts ToetsSettings
		json.Unmarshal(r.Settings, &ts)
		stands, err := s.DiplomaStands(r.PlayerID, r.Exercise)
		if err != nil {
			return res, err
		}
		res.PractiseLeft = stands[r.Mode][strconv.Itoa(ts.Table)].PractiseLeft
	}
	if err := s.db.QueryRow(`SELECT COALESCE(MAX(score), 0) FROM rounds WHERE player_id = ? AND exercise = ? AND mode = ? AND finished IS NOT NULL AND id <> ?`,
		r.PlayerID, r.Exercise, r.Mode, r.ID).Scan(&res.PrevBest); err != nil {
		return res, err
	}
	res.Record = r.Score > res.PrevBest && r.Correct > 0
	if err := s.db.QueryRow(`SELECT COALESCE(SUM(stars), 0) FROM rounds WHERE player_id = ? AND finished IS NOT NULL`, r.PlayerID).Scan(&res.TotalStars); err != nil {
		return res, err
	}
	res.NewUnicorns, err = s.unlock(r.PlayerID, res.TotalStars)
	if err != nil {
		return res, err
	}
	if res.NewUnicorns == nil {
		res.NewUnicorns = []string{}
	}
	for _, u := range game.Unicorns {
		if u.Need > res.TotalStars {
			res.NextUnicorn = &struct {
				Key  string `json:"key"`
				Need int    `json:"need"`
			}{u.Key, u.Need}
			break
		}
	}
	return res, nil
}

// ---- statistics -------------------------------------------------------------

// Attempts returns every answer of a player for an exercise, oldest first.
func (s *Store) Attempts(playerID int64, exercise string) ([]game.Attempt, error) {
	rows, err := s.db.Query(`SELECT item, correct, ms, at FROM answers WHERE player_id = ? AND exercise = ? ORDER BY id`, playerID, exercise)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []game.Attempt
	for rows.Next() {
		var a game.Attempt
		if err := rows.Scan(&a.Item, &a.Correct, &a.MS, &a.At); err != nil {
			return nil, err
		}
		out = append(out, a)
	}
	return out, rows.Err()
}

// Rounds returns finished rounds with at least one answer, newest first.
// playerID 0 means every player; exercise and mode "" mean any.
// order "score" sorts on score (highest first) instead of date.
func (s *Store) Rounds(playerID int64, exercise, mode, order string, limit int) ([]Round, error) {
	q := `SELECT ` + roundCols + ` FROM rounds r JOIN players p ON p.id = r.player_id
		WHERE r.finished IS NOT NULL AND r.correct + r.mistakes > 0 AND p.deleted = 0`
	var args []any
	if playerID != 0 {
		q += ` AND r.player_id = ?`
		args = append(args, playerID)
	} else {
		q += ` AND p.role = 'kind'` // parents are not on the scoreboard
	}
	if exercise != "" {
		q += ` AND r.exercise = ?`
		args = append(args, exercise)
	}
	if mode != "" {
		q += ` AND r.mode = ?`
		args = append(args, mode)
	}
	if order == "score" {
		q += ` ORDER BY r.score DESC, r.id ASC`
	} else {
		q += ` ORDER BY r.id DESC`
	}
	if limit <= 0 || limit > 500 {
		limit = 50
	}
	q += fmt.Sprintf(" LIMIT %d", limit)
	rows, err := s.db.Query(q, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Round{}
	for rows.Next() {
		r, err := scanRound(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, r)
	}
	return out, rows.Err()
}

// DayCount is the number of answers on one day.
type DayCount struct {
	Day     string `json:"day"`
	Answers int    `json:"answers"`
	Correct int    `json:"correct"`
}

// Days returns answers per day for a player and exercise, newest first.
func (s *Store) Days(playerID int64, exercise string, limit int) ([]DayCount, error) {
	rows, err := s.db.Query(`SELECT substr(at, 1, 10) AS d, COUNT(*), SUM(correct) FROM answers
		WHERE player_id = ? AND exercise = ? GROUP BY d ORDER BY d DESC LIMIT ?`, playerID, exercise, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []DayCount{}
	for rows.Next() {
		var d DayCount
		if err := rows.Scan(&d.Day, &d.Answers, &d.Correct); err != nil {
			return nil, err
		}
		out = append(out, d)
	}
	return out, rows.Err()
}
