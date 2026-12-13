package store

import (
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"strconv"
	"strings"

	"github.com/ArjanM83/school-spark/internal/game"
)

// ToetsSettings are stored in the settings of a test round: the sums in
// the order they are asked, the time limit per sum and the mistakes allowed.
type ToetsSettings struct {
	Table       int      `json:"table,omitempty"` // a diploma: the table it is about
	Sums        []string `json:"sums"`
	LimitMS     int      `json:"limit_ms"`
	MaxMistakes int      `json:"max_mistakes"`
}

// ToetsInfo is a test with its current settings and prize, for the GUI.
type ToetsInfo struct {
	game.Toets
	Count int   `json:"count"` // number of sums
	Need  []int `json:"need"`  // tables whose sneldiploma opens the test for a child
	Prize Prize `json:"prize"`
}

// Prize is what a child gets for passing a test (set by the parent).
type Prize struct {
	Title    string `json:"title"`
	HasImage bool   `json:"has_image"`
	Updated  string `json:"updated"`
}

func (s *Store) setting(key string, v any) (bool, error) {
	var raw string
	err := s.db.QueryRow(`SELECT value FROM settings WHERE key = ?`, key).Scan(&raw)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	return true, json.Unmarshal([]byte(raw), v)
}

func (s *Store) putSetting(key string, v any) error {
	raw, err := json.Marshal(v)
	if err != nil {
		return err
	}
	_, err = s.db.Exec(`INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`, key, string(raw))
	return err
}

// Toets returns a test with the mistakes the parent allows. The time per
// sum is fixed (game.Toetsen); a limit_ms stored by an older version is
// left alone.
func (s *Store) Toets(mode string) (game.Toets, error) {
	t, ok := game.Toetsen[mode]
	if !ok {
		return t, fmt.Errorf("onbekende toets %q", mode)
	}
	var c struct {
		MaxMistakes int `json:"max_mistakes"`
	}
	found, err := s.setting("toets."+mode, &c)
	if err != nil {
		return t, err
	}
	if found {
		t.MaxMistakes = c.MaxMistakes
	}
	return t, nil
}

// Diploma returns a diploma with the mistakes the parent allows. The time
// per sum is fixed (game.Diplomas), as for a test.
func (s *Store) Diploma(mode string) (game.Diploma, error) {
	d, ok := game.Diplomas[mode]
	if !ok {
		return d, fmt.Errorf("onbekend diploma %q", mode)
	}
	var c struct {
		MaxMistakes int `json:"max_mistakes"`
	}
	found, err := s.setting("toets."+mode, &c)
	if err != nil {
		return d, err
	}
	if found {
		d.MaxMistakes = c.MaxMistakes
	}
	return d, nil
}

// Diplomas returns the diplomas with their settings, in the order they are earned.
func (s *Store) Diplomas() ([]game.Diploma, error) {
	out := []game.Diploma{}
	for _, k := range game.DiplomaKeys {
		d, err := s.Diploma(k)
		if err != nil {
			return nil, err
		}
		out = append(out, d)
	}
	return out, nil
}

// DiplomaStand is how a player did on one diploma of one table.
type DiplomaStand struct {
	Attempts    int    `json:"attempts"`
	BestCorrect int    `json:"best_correct"`
	PassedAt    string `json:"passed_at"` // first time passed, "" if never
	// PractiseLeft: the child first has to practise (game.Diploma.Tries):
	// this many right answers to sums of the table in a game are still
	// needed before the next attempt. 0: the diploma is open.
	PractiseLeft int `json:"practise_left"`
}

// DiplomaStands returns per diploma mode and per table (as text, "3") how
// a player did. Only tables with at least one finished attempt, or with
// practice to do first, are in it.
func (s *Store) DiplomaStands(playerID int64, exercise string) (map[string]map[string]DiplomaStand, error) {
	out := map[string]map[string]DiplomaStand{}
	for _, k := range game.DiplomaKeys {
		out[k] = map[string]DiplomaStand{}
	}
	rows, err := s.db.Query(`SELECT mode, CAST(json_extract(settings, '$.table') AS INTEGER), COUNT(*), COALESCE(MAX(correct), 0),
			COALESCE(MIN(CASE WHEN passed = 1 THEN finished END), '')
		FROM rounds WHERE player_id = ? AND exercise = ? AND mode IN ('diploma', 'sneldiploma') AND finished IS NOT NULL AND correct + mistakes > 0
		GROUP BY 1, 2`, playerID, exercise)
	if err != nil {
		return nil, err
	}
	for rows.Next() {
		var mode string
		var table int
		var d DiplomaStand
		if err := rows.Scan(&mode, &table, &d.Attempts, &d.BestCorrect, &d.PassedAt); err != nil {
			rows.Close()
			return nil, err
		}
		if out[mode] != nil {
			out[mode][strconv.Itoa(table)] = d
		}
	}
	if err := rows.Close(); err != nil {
		return nil, err
	}
	// Practice first: not for a parent, and not for a diploma the player has.
	var role string
	if err := s.db.QueryRow(`SELECT role FROM players WHERE id = ?`, playerID).Scan(&role); err != nil && !errors.Is(err, sql.ErrNoRows) {
		return nil, err
	}
	if role == RoleParent {
		return out, nil
	}
	for _, k := range game.DiplomaKeys {
		d := game.Diplomas[k]
		if d.Tries <= 0 {
			continue
		}
		for table := 1; table <= 10; table++ {
			st := out[k][strconv.Itoa(table)]
			if st.PassedAt != "" {
				continue
			}
			left, err := s.practiseLeft(playerID, exercise, d, table)
			if err != nil {
				return nil, err
			}
			if left > 0 {
				st.PractiseLeft = left
				out[k][strconv.Itoa(table)] = st
			}
		}
	}
	return out, nil
}

// practiseLeft tells how many right answers to sums of a table a player
// still needs in the games before the next attempt at a diploma of that
// table: 0 unless the last d.Tries attempts were all not passed with fewer
// than d.Practise such answers between them and since the last one. An
// attempt that was stopped counts once it has a wrong answer, so stopping
// before the last heart is lost does not help.
func (s *Store) practiseLeft(playerID int64, exercise string, d game.Diploma, table int) (int, error) {
	rows, err := s.db.Query(`SELECT r.id FROM rounds r
		WHERE r.player_id = ? AND r.exercise = ? AND r.mode = ? AND CAST(json_extract(r.settings, '$.table') AS INTEGER) = ?
			AND COALESCE(r.passed, 0) = 0 AND EXISTS (SELECT 1 FROM answers a WHERE a.round_id = r.id AND a.correct = 0)
		ORDER BY r.id DESC LIMIT ?`, playerID, exercise, d.Key, table, d.Tries)
	if err != nil {
		return 0, err
	}
	var failed []int64 // newest first
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			rows.Close()
			return 0, err
		}
		failed = append(failed, id)
	}
	if err := rows.Close(); err != nil {
		return 0, err
	}
	if len(failed) < d.Tries {
		return 0, nil
	}
	// practised counts the right answers to sums of the table in the games
	// of rounds started after round lo and before round hi (0: until now).
	tests := game.TestModes()
	practised := func(lo, hi int64) (int, error) {
		q := `SELECT COUNT(*) FROM answers a JOIN rounds r ON r.id = a.round_id
			WHERE a.player_id = ? AND a.exercise = ? AND a.correct = 1 AND a.item LIKE ? AND r.id > ? AND (? = 0 OR r.id < ?)
				AND r.mode NOT IN (?` + strings.Repeat(", ?", len(tests)-1) + `)`
		args := []any{playerID, exercise, "%x" + strconv.Itoa(table), lo, hi, hi}
		for _, m := range tests {
			args = append(args, m)
		}
		var n int
		err := s.db.QueryRow(q, args...).Scan(&n)
		return n, err
	}
	since, err := practised(failed[0], 0)
	if err != nil || since >= d.Practise {
		return 0, err
	}
	for i := 1; i < len(failed); i++ {
		between, err := practised(failed[i], failed[i-1])
		if err != nil || between >= d.Practise {
			return 0, err
		}
	}
	return d.Practise - since, nil
}

// toetsLock tells whether a test is still closed for a player, and how many
// of the sneldiplomas it needs the player has. A parent is never locked
// out, and neither is a child that passed the test before.
func toetsLock(p Player, t game.Toets, stands map[string]map[string]DiplomaStand, passedBefore bool) (locked bool, have, need int) {
	tables := t.Need()
	for _, tb := range tables {
		if stands["sneldiploma"][strconv.Itoa(tb)].PassedAt != "" {
			have++
		}
	}
	return p.Role != RoleParent && !passedBefore && have < len(tables), have, len(tables)
}

// LockedTables returns the tables a player may not practise yet, each with
// the key of the test that opens it (game.TableGates): a table stays
// closed until the player passed that test. A parent is never locked out.
// The key of the map is the table as text ("6"), as in the diplomas.
func (s *Store) LockedTables(p Player, exercise string) (map[string]string, error) {
	out := map[string]string{}
	if p.Role == RoleParent {
		return out, nil
	}
	passed := map[string]bool{}
	rows, err := s.db.Query(`SELECT DISTINCT mode FROM rounds WHERE player_id = ? AND exercise = ? AND passed = 1`, p.ID, exercise)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var mode string
		if err := rows.Scan(&mode); err != nil {
			return nil, err
		}
		passed[mode] = true
	}
	for tb, key := range game.TableGates() {
		if !passed[key] {
			out[strconv.Itoa(tb)] = key
		}
	}
	return out, rows.Err()
}

// tableClosed is the message for a player that starts a round with a
// table that is still closed.
func tableClosed(table int, toets string) error {
	return fmt.Errorf("de tafel van %d gaat open als je de %s hebt gehaald", table, game.Toetsen[toets].Title)
}

// SetToets changes the mistakes allowed of a test or a diploma. The time
// per sum is not a setting: it is fixed in game.Toetsen and game.Diplomas.
func (s *Store) SetToets(mode string, maxMistakes int) error {
	if !game.IsTest(mode) {
		return fmt.Errorf("onbekende toets %q", mode)
	}
	most := 30
	if game.IsDiploma(mode) {
		most = game.Diplomas[mode].Count - 1
	}
	if maxMistakes < 0 || maxMistakes > most {
		return fmt.Errorf("het aantal toegestane fouten moet tussen 0 en %d liggen", most)
	}
	return s.putSetting("toets."+mode, map[string]int{"max_mistakes": maxMistakes})
}

// Toetsen returns every test with settings and prize, in display order.
func (s *Store) Toetsen() ([]ToetsInfo, error) {
	out := []ToetsInfo{}
	for _, k := range game.ToetsKeys {
		t, err := s.Toets(k)
		if err != nil {
			return nil, err
		}
		count := len(t.Tables) * 10
		if len(t.Focus) > 0 {
			count = len(t.Focus)*10 + t.Extra
		}
		p, err := s.Prize(k)
		if err != nil {
			return nil, err
		}
		out = append(out, ToetsInfo{Toets: t, Count: count, Need: t.Need(), Prize: p})
	}
	return out, nil
}

// Prize returns the prize of a test (empty when none is set).
func (s *Store) Prize(toets string) (Prize, error) {
	var p Prize
	err := s.db.QueryRow(`SELECT title, image IS NOT NULL AND length(image) > 0, updated FROM prizes WHERE toets = ?`, toets).Scan(&p.Title, &p.HasImage, &p.Updated)
	if errors.Is(err, sql.ErrNoRows) {
		return Prize{}, nil
	}
	return p, err
}

// PrizeImage returns the picture of a prize.
func (s *Store) PrizeImage(toets string) (mime string, data []byte, err error) {
	err = s.db.QueryRow(`SELECT mime, image FROM prizes WHERE toets = ? AND image IS NOT NULL`, toets).Scan(&mime, &data)
	if errors.Is(err, sql.ErrNoRows) || (err == nil && len(data) == 0) {
		return "", nil, ErrNotFound
	}
	return mime, data, err
}

// SetPrize stores the title of a prize, and the picture when data is given.
func (s *Store) SetPrize(toets, title, mime string, data []byte) error {
	if !game.IsToets(toets) {
		return fmt.Errorf("onbekende toets %q", toets)
	}
	if len([]rune(title)) > 120 {
		return errors.New("de naam van het cadeau is te lang")
	}
	if _, err := s.db.Exec(`INSERT INTO prizes (toets, title, updated) VALUES (?, ?, ?) ON CONFLICT(toets) DO UPDATE SET title = excluded.title, updated = excluded.updated`,
		toets, title, now()); err != nil {
		return err
	}
	if data != nil {
		_, err := s.db.Exec(`UPDATE prizes SET image = ?, mime = ? WHERE toets = ?`, data, mime, toets)
		return err
	}
	return nil
}

// DeletePrize removes the prize of a test.
func (s *Store) DeletePrize(toets string) error {
	_, err := s.db.Exec(`DELETE FROM prizes WHERE toets = ?`, toets)
	return err
}

// ---- live ---------------------------------------------------------------------

// AnswerRow is one stored answer.
type AnswerRow struct {
	RoundID int64  `json:"round_id"`
	Item    string `json:"item"`
	Given   string `json:"given"`
	Correct bool   `json:"correct"`
	MS      int64  `json:"ms"`
	Points  int    `json:"points"`
	At      string `json:"at"`
}

// RoundAnswers returns the answers of a round, oldest first.
func (s *Store) RoundAnswers(roundID int64) ([]AnswerRow, error) {
	rows, err := s.db.Query(`SELECT round_id, item, given, correct, ms, points, at FROM answers WHERE round_id = ? ORDER BY id`, roundID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []AnswerRow{}
	for rows.Next() {
		var a AnswerRow
		if err := rows.Scan(&a.RoundID, &a.Item, &a.Given, &a.Correct, &a.MS, &a.Points, &a.At); err != nil {
			return nil, err
		}
		out = append(out, a)
	}
	return out, rows.Err()
}

// LatestRound returns the newest round of a player (finished or not).
func (s *Store) LatestRound(playerID int64) (Round, error) {
	r, err := scanRound(s.db.QueryRow(`SELECT `+roundCols+` FROM rounds r JOIN players p ON p.id = r.player_id WHERE r.player_id = ? ORDER BY r.id DESC LIMIT 1`, playerID))
	if errors.Is(err, sql.ErrNoRows) {
		return r, ErrNotFound
	}
	return r, err
}

// LastActivity returns the time of the newest answer of a player ("" if none).
func (s *Store) LastActivity(playerID int64) (string, error) {
	var at sql.NullString
	err := s.db.QueryRow(`SELECT MAX(at) FROM answers WHERE player_id = ?`, playerID).Scan(&at)
	return at.String, err
}
