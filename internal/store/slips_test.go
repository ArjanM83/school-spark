package store

import (
	"encoding/json"
	"path/filepath"
	"testing"
)

func TestSlips(t *testing.T) {
	path := filepath.Join(t.TempDir(), "Database", "AM_DB.db")
	st, err := Open(path)
	if err != nil {
		t.Fatal(err)
	}
	p, _ := st.CreatePlayer(PlayerInput{Name: "Testkind", Groep: 4})
	start := func(mode, settings string) int64 {
		t.Helper()
		r, err := st.StartRound(p.ID, "tafels", mode, json.RawMessage(settings))
		if err != nil {
			t.Fatal(err)
		}
		return r.ID
	}
	count := func(table string, round int64) (n int) {
		t.Helper()
		if err := st.db.QueryRow(`SELECT COUNT(*) FROM `+table+` WHERE round_id = ?`, round).Scan(&n); err != nil {
			t.Fatal(err)
		}
		return n
	}

	// A new round: the slip counts nowhere and the streak goes on.
	id := start("reis", `{"tables":[4]}`)
	st.Answer(id, "2x4", "8", 2000)
	st.Answer(id, "3x4", "12", 2000)
	if res, err := st.Answer(id, "4x4", "1", 2000); err != nil || !res.Slip || res.Correct || res.Streak != 2 {
		t.Fatalf("slip: %+v %v", res, err)
	}
	if res, _ := st.Answer(id, "4x4", "16", 2000); !res.Correct || res.Streak != 3 {
		t.Fatalf("after the slip: %+v", res)
	}
	for _, wrong := range []string{"6", "8", "18", "161"} {
		if res, _ := st.Answer(id, "4x4", wrong, 2000); res.Slip || res.Correct {
			t.Fatalf("%q is a mistake: %+v", wrong, res)
		}
	}
	if fin, _ := st.FinishRound(id); fin.Round.Correct != 3 || fin.Round.Mistakes != 4 || fin.Round.BestStreak != 3 {
		t.Fatalf("round: %+v", fin.Round)
	}

	// A slip has a number in the round too: what comes after it, sent twice, is stored once.
	id = start("doolhof", `{"tables":[4],"level":1}`)
	st.AnswerOnce(id, "4x4", "1", 0, 1)
	st.AnswerOnce(id, "2x4", "8", 0, 2)
	st.AnswerOnce(id, "2x4", "8", 0, 2)
	if count("answers", id) != 1 || count("slips", id) != 1 {
		t.Fatalf("sent twice: %d answers, %d slips", count("answers", id), count("slips", id))
	}

	// With a time limit a half answer was too late: wrong.
	st.db.Exec(`UPDATE players SET role = 'ouder' WHERE id = ?`, p.ID)
	id = start("sneldiploma", `{"table":4}`)
	if res, _ := st.Answer(id, "4x4", "1", 4501); res.Slip || res.Correct || count("answers", id) != 1 {
		t.Fatalf("too late: %+v", res)
	}
	st.db.Exec(`UPDATE players SET role = 'kind' WHERE id = ?`, p.ID)
	late := id

	// A database of before: two slips and a mistake, stored as three mistakes.
	old := start("reis", `{"tables":[4]}`)
	half := start("reis", `{"tables":[4]}`) // not finished
	dip := start("diploma", `{"table":4}`)
	add := func(round int64, item, given string, correct, points int) {
		t.Helper()
		if _, err := st.db.Exec(`INSERT INTO answers (round_id, player_id, exercise, item, given, correct, ms, points, at) VALUES (?, ?, 'tafels', ?, ?, ?, 2000, ?, '2026-12-10 18:00:00')`,
			round, p.ID, item, given, correct, points); err != nil {
			t.Fatal(err)
		}
	}
	add(old, "2x4", "8", 1, 15)
	add(old, "3x4", "12", 1, 15)
	add(old, "4x4", "1", 0, 0)
	add(old, "5x4", "20", 1, 15) // third in a row: +3
	add(old, "7x4", "2", 0, 0)
	add(old, "6x4", "24", 1, 15) // fourth: +4
	add(old, "9x4", "35", 0, 0)
	add(old, "4x4", "16", 1, 15)
	add(half, "9x4", "3", 0, 0)
	add(dip, "3x4", "1", 0, 0)
	st.db.Exec(`UPDATE rounds SET finished = started, correct = 5, mistakes = 3, best_streak = 2, score = 75, stars = 2 WHERE id = ?`, old)
	st.db.Exec(`UPDATE rounds SET finished = started, correct = 19, mistakes = 1, stars = 3, passed = 1 WHERE id = ?`, dip)
	if _, err := st.db.Exec(`DROP TABLE slips; ALTER TABLE players DROP COLUMN pin_always; PRAGMA user_version = 4`); err != nil {
		t.Fatal(err)
	}
	st.Close()
	if st, err = Open(path); err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	r, _ := st.GetRound(old)
	if r.Correct != 5 || r.Mistakes != 1 || r.BestStreak != 4 || r.Score != 82 || r.Stars != 3 {
		t.Errorf("corrected round: %+v", r)
	}
	if count("answers", old) != 6 || count("slips", old) != 2 || count("answers", half) != 0 || count("slips", half) != 1 {
		t.Error("the slips were not moved")
	}
	if r, _ := st.GetRound(dip); r.Passed == nil || !*r.Passed || r.Stars != 3 || r.Mistakes != 0 {
		t.Errorf("a diploma stays: %+v", r)
	}
	if count("answers", late) != 1 || count("slips", late) != 0 {
		t.Error("an answer that was too late stays a mistake")
	}
	var sum int
	st.db.QueryRow(`SELECT SUM(points) FROM answers WHERE round_id = ?`, old).Scan(&sum)
	if sum != r.Score {
		t.Errorf("points %d, score %d", sum, r.Score)
	}
}
