package store

import (
	"database/sql"
	"sort"
	"strings"

	"github.com/ArjanM83/school-spark/internal/game"
)

// Progress is everything the "how am I doing" pages show for one player
// and exercise. The API and the MCP server both use it.
type Progress struct {
	Player   Player                `json:"player"`
	Exercise string                `json:"exercise"`
	Cells    []*game.Cell          `json:"cells"`
	Tricky   []*game.Cell          `json:"tricky"`
	Answers  int                   `json:"answers"`
	Correct  int                   `json:"correct"`
	Days     []DayCount            `json:"days"`
	Best     map[string]int        `json:"best"`
	Recent   []Round               `json:"recent_rounds"`
	Levels   map[string]int        `json:"levels"`
	Toetsen  map[string]ToetsStand `json:"toetsen"`
	// Diplomas: per diploma mode and per table ("3") how the player did.
	Diplomas map[string]map[string]DiplomaStand `json:"diplomas"`
	// Stories: per story key how often the player finished it.
	Stories map[string]StoryStand `json:"stories"`
	// Mazes: how many mazes (levels) the player finished.
	Mazes int `json:"mazes"`
	// LockedTables: the tables the player may not practise yet ("6"), each
	// with the key of the test that opens it (Store.LockedTables).
	LockedTables map[string]string `json:"locked_tables"`
}

// StoryStand is how a player did on one story (of any story line).
type StoryStand struct {
	Finished  int `json:"finished"`   // times played to the end
	BestStars int `json:"best_stars"` // 4: with the superster
	BestScore int `json:"best_score"`
}

// StoryStands returns per story key how a player did. Only stories the
// player finished at least once are in it.
func (s *Store) StoryStands(playerID int64, exercise string) (map[string]StoryStand, error) {
	out := map[string]StoryStand{}
	args := []any{playerID, exercise}
	for _, m := range game.StoryModes {
		args = append(args, m)
	}
	rows, err := s.db.Query(`SELECT COALESCE(json_extract(settings, '$.story'), ''), COUNT(*), COALESCE(MAX(stars), 0), COALESCE(MAX(score), 0)
		FROM rounds WHERE player_id = ? AND exercise = ? AND mode IN (?`+strings.Repeat(", ?", len(game.StoryModes)-1)+`) AND finished IS NOT NULL AND correct + mistakes > 0
		GROUP BY 1`, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var key string
		var st StoryStand
		if err := rows.Scan(&key, &st.Finished, &st.BestStars, &st.BestScore); err != nil {
			return nil, err
		}
		if key != "" {
			out[key] = st
		}
	}
	return out, rows.Err()
}

// ToetsStand is how a player did on a test so far.
type ToetsStand struct {
	Attempts    int    `json:"attempts"`
	BestCorrect int    `json:"best_correct"`
	BestAvgMS   int64  `json:"best_avg_ms"` // of the passed attempts, else 0
	PassedAt    string `json:"passed_at"`   // first time passed, "" if never
	// Locked: the player first has to earn sneldiplomas (Have of Need).
	Locked bool `json:"locked"`
	Have   int  `json:"have"`
	Need   int  `json:"need"`
}

// Progress builds the progress of a player for an exercise.
func (s *Store) Progress(playerID int64, exercise string) (Progress, error) {
	p, err := s.GetPlayer(playerID)
	if err != nil {
		return Progress{}, err
	}
	out := Progress{Player: p, Exercise: exercise, Best: map[string]int{}, Levels: map[string]int{}}
	attempts, err := s.Attempts(playerID, exercise)
	if err != nil {
		return out, err
	}
	cells := game.Mastery(attempts)
	// Every answer counts here, also those of a maze, which are not in the
	// cells.
	out.Answers = len(attempts)
	for _, a := range attempts {
		if a.Correct {
			out.Correct++
		}
	}
	out.Cells = []*game.Cell{}
	for _, c := range cells {
		out.Cells = append(out.Cells, c)
		out.Levels[c.Level]++
	}
	sort.Slice(out.Cells, func(i, j int) bool { return out.Cells[i].Item < out.Cells[j].Item })
	out.Tricky = game.Tricky(cells)
	if out.Tricky == nil {
		out.Tricky = []*game.Cell{}
	}
	if out.Days, err = s.Days(playerID, exercise, 14); err != nil {
		return out, err
	}
	for mode := range game.Modes {
		best, err := s.Rounds(playerID, exercise, mode, "score", 1)
		if err != nil {
			return out, err
		}
		if len(best) > 0 {
			out.Best[mode] = best[0].Score
		}
	}
	if out.Diplomas, err = s.DiplomaStands(playerID, exercise); err != nil {
		return out, err
	}
	if out.Stories, err = s.StoryStands(playerID, exercise); err != nil {
		return out, err
	}
	if err := s.db.QueryRow(`SELECT COALESCE(MAX(json_extract(settings, '$.level')), 0) FROM rounds
		WHERE player_id = ? AND exercise = ? AND mode = ? AND finished IS NOT NULL AND correct > 0`, playerID, exercise, game.MazeMode).Scan(&out.Mazes); err != nil {
		return out, err
	}
	if out.LockedTables, err = s.LockedTables(p, exercise); err != nil {
		return out, err
	}
	out.Toetsen = map[string]ToetsStand{}
	for _, k := range game.ToetsKeys {
		var t ToetsStand
		var passedAt sql.NullString
		if err := s.db.QueryRow(`SELECT COUNT(*), COALESCE(MAX(correct), 0), MIN(CASE WHEN passed = 1 THEN finished END)
			FROM rounds WHERE player_id = ? AND exercise = ? AND mode = ? AND finished IS NOT NULL AND correct + mistakes > 0`,
			playerID, exercise, k).Scan(&t.Attempts, &t.BestCorrect, &passedAt); err != nil {
			return out, err
		}
		t.PassedAt = passedAt.String
		if t.PassedAt != "" {
			s.db.QueryRow(`SELECT COALESCE(MIN((SELECT AVG(a.ms) FROM answers a WHERE a.round_id = r.id AND a.correct = 1)), 0)
				FROM rounds r WHERE r.player_id = ? AND r.mode = ? AND r.passed = 1`, playerID, k).Scan(&t.BestAvgMS)
		}
		t.Locked, t.Have, t.Need = toetsLock(p, game.Toetsen[k], out.Diplomas, t.PassedAt != "")
		out.Toetsen[k] = t
	}
	out.Recent, err = s.Rounds(playerID, exercise, "", "", 10)
	return out, err
}

// PlayerTotals is one line of the overall scoreboard.
type PlayerTotals struct {
	Player
	Answers int `json:"answers"`
	Correct int `json:"correct"`
	Days    int `json:"days"`
}

// Totals returns per player the stars, unicorns, answers and practice days.
func (s *Store) Totals(exercise string) ([]PlayerTotals, error) {
	players, err := s.ListPlayers()
	if err != nil {
		return nil, err
	}
	out := []PlayerTotals{}
	for _, p := range players {
		if p.Role == RoleParent {
			continue // parents are not on the scoreboard
		}
		t := PlayerTotals{Player: p}
		if err := s.db.QueryRow(`SELECT COUNT(*), COALESCE(SUM(correct), 0), COUNT(DISTINCT substr(at, 1, 10)) FROM answers WHERE player_id = ? AND exercise = ?`,
			p.ID, exercise).Scan(&t.Answers, &t.Correct, &t.Days); err != nil {
			return nil, err
		}
		out = append(out, t)
	}
	sort.SliceStable(out, func(i, j int) bool { return out[i].Stars > out[j].Stars })
	return out, nil
}
