package store

import (
	"database/sql"
	"encoding/json"

	"github.com/ArjanM83/school-spark/internal/game"
)

// Slips: answers with a digit missing (game.MissingDigit). They count
// nowhere. With a time limit per sum there are none: no OK is asked there, so
// a half answer is one that was too late, and that is wrong.

// limitMS is the time limit per sum of a round, 0 for none.
func limitMS(mode, settings string) int {
	if !game.IsTest(mode) {
		return 0
	}
	var ts ToetsSettings
	json.Unmarshal([]byte(settings), &ts)
	return ts.LimitMS
}

// moveSlips takes the slips of before out of the answers (migration 5) and
// corrects the finished rounds they were in: fewer mistakes, a streak that
// was not broken with its points, and the stars that go with that. A round
// never gets worse. Tests and diplomas keep their result and stars, and no
// superster is given afterwards.
func moveSlips(tx *sql.Tx) error {
	type slip struct {
		id, round      int64
		mode, settings string
		finished       bool
		ex, item, give string
	}
	rows, err := tx.Query(`SELECT a.id, r.id, r.mode, r.settings, r.finished IS NOT NULL, a.exercise, a.item, a.given
		FROM answers a JOIN rounds r ON r.id = a.round_id WHERE a.correct = 0 ORDER BY a.id`)
	if err != nil {
		return err
	}
	defer rows.Close()
	var slips []slip
	for rows.Next() {
		var s slip
		if err := rows.Scan(&s.id, &s.round, &s.mode, &s.settings, &s.finished, &s.ex, &s.item, &s.give); err != nil {
			return err
		}
		ex, ok := game.Exercises[s.ex]
		if !ok || limitMS(s.mode, s.settings) > 0 {
			continue
		}
		if _, expected, ok := ex.Check(s.item, s.give); ok && game.MissingDigit(s.give, expected) {
			slips = append(slips, s)
		}
	}
	if err := rows.Err(); err != nil {
		return err
	}
	rows.Close()

	gone := map[int64]map[int64]bool{} // the slips per finished round
	modes := map[int64]string{}
	for _, s := range slips {
		if s.finished {
			if gone[s.round] == nil {
				gone[s.round] = map[int64]bool{}
			}
			gone[s.round][s.id] = true
			modes[s.round] = s.mode
		}
	}
	for round, ids := range gone {
		if err := withoutSlips(tx, round, modes[round], ids); err != nil {
			return err
		}
	}
	for _, s := range slips {
		if _, err := tx.Exec(`INSERT INTO slips (round_id, player_id, exercise, item, given, ms, at)
			SELECT round_id, player_id, exercise, item, given, ms, at FROM answers WHERE id = ?`, s.id); err != nil {
			return err
		}
		if _, err := tx.Exec(`DELETE FROM answers WHERE id = ?`, s.id); err != nil {
			return err
		}
	}
	return nil
}

// withoutSlips corrects the totals of a finished round, and the points of
// its answers, for the answers in slips that no longer count.
func withoutSlips(tx *sql.Tx, round int64, mode string, slips map[int64]bool) error {
	rows, err := tx.Query(`SELECT id, correct FROM answers WHERE round_id = ? ORDER BY id`, round)
	if err != nil {
		return err
	}
	defer rows.Close()
	extra := map[int64]int{} // more points per answer, for the longer streak
	var correct, mistakes, best, more, was, is int
	for rows.Next() {
		var id int64
		var right bool
		if err := rows.Scan(&id, &right); err != nil {
			return err
		}
		switch {
		case right:
			correct++
			was++
			is++
			best = max(best, is)
			// Only the bonus for the streak changes; the time does not.
			if d := game.Points(true, 0, is) - game.Points(true, 0, was); d > 0 {
				extra[id] = d
				more += d
			}
		case slips[id]:
			was = 0
		default:
			mistakes++
			was, is = 0, 0
		}
	}
	if err := rows.Err(); err != nil {
		return err
	}
	rows.Close()
	for id, d := range extra {
		if _, err := tx.Exec(`UPDATE answers SET points = points + ? WHERE id = ?`, d, id); err != nil {
			return err
		}
	}
	stars := 0
	if !game.IsTest(mode) {
		stars = game.Stars(mode, correct, mistakes)
	}
	_, err = tx.Exec(`UPDATE rounds SET mistakes = ?, best_streak = MAX(best_streak, ?), score = score + ?, stars = MAX(stars, ?) WHERE id = ?`,
		mistakes, best, more, stars, round)
	return err
}
