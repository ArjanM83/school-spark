package store

import (
	"encoding/json"
	"fmt"
	"path/filepath"
	"testing"
)

func TestRoundFlow(t *testing.T) {
	st, err := Open(filepath.Join(t.TempDir(), "Database", "AM_DB.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	p, err := st.CreatePlayer(PlayerInput{Name: "Testkind", Groep: 4})
	if err != nil {
		t.Fatal(err)
	}
	if len(p.Unicorns) != 1 || p.Avatar != "sterretje" {
		t.Fatalf("new player: %+v", p)
	}
	r, err := st.StartRound(p.ID, "tafels", "reis", json.RawMessage(`{"tables":[2,5]}`))
	if err != nil {
		t.Fatal(err)
	}
	for i := 1; i <= 15; i++ {
		res, err := st.Answer(r.ID, "3x5", "15", 2000)
		if err != nil || !res.Correct {
			t.Fatalf("answer %d: %+v %v", i, res, err)
		}
	}
	if res, _ := st.Answer(r.ID, "4x2", "9", 2000); res.Correct || res.Expected != "8" || res.Streak != 0 {
		t.Fatalf("wrong answer: %+v", res)
	}
	fin, err := st.FinishRound(r.ID)
	if err != nil {
		t.Fatal(err)
	}
	if fin.Round.Correct != 15 || fin.Round.Mistakes != 1 || fin.Round.Stars != 3 || !fin.Record || fin.TotalStars != 3 {
		t.Fatalf("finish: %+v", fin)
	}
	if len(fin.NewUnicorns) != 1 || fin.NewUnicorns[0] != "wolkje" {
		t.Fatalf("new unicorns: %v", fin.NewUnicorns)
	}
	if _, err := st.Answer(r.ID, "3x5", "15", 1000); err != ErrFinished {
		t.Fatalf("answer after finish: %v", err)
	}
	again, _ := st.FinishRound(r.ID)
	if len(again.NewUnicorns) != 0 || again.Round.Score != fin.Round.Score {
		t.Fatalf("finish twice: %+v", again)
	}
	prog, err := st.Progress(p.ID, "tafels")
	if err != nil {
		t.Fatal(err)
	}
	if prog.Answers != 16 || len(prog.Tricky) != 1 || prog.Tricky[0].Item != "4x2" || prog.Best["reis"] != fin.Round.Score {
		t.Fatalf("progress: %+v", prog)
	}
	p, _ = st.UpdatePlayer(p.ID, PlayerInput{Name: "Testkind", Groep: 5, Avatar: "wolkje"})
	if p.Avatar != "wolkje" || p.Groep != 5 || p.Stars != 3 {
		t.Fatalf("update: %+v", p)
	}
	p, _ = st.UpdatePlayer(p.ID, PlayerInput{Name: "Testkind", Groep: 5, Avatar: "koningin"})
	if p.Avatar != "wolkje" {
		t.Fatal("a locked unicorn cannot be the avatar")
	}
}

func TestToetsAndParent(t *testing.T) {
	st, err := Open(filepath.Join(t.TempDir(), "Database", "AM_DB.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	kid, _ := st.CreatePlayer(PlayerInput{Name: "Testkind", Groep: 4})
	if _, err := st.CreatePlayer(PlayerInput{Name: "Ouder", Role: RoleParent}); err == nil {
		t.Fatal("parent without pin accepted")
	}
	par, err := st.CreatePlayer(PlayerInput{Name: "Ouder", Role: RoleParent, Pin: "4321"})
	if err != nil || !par.Locked || par.Role != RoleParent || par.Groep != 0 {
		t.Fatalf("parent: %+v %v", par, err)
	}
	if ok, _ := st.CheckPin(par.ID, "4321"); !ok {
		t.Fatal("right pin refused")
	}
	if ok, _ := st.CheckPin(par.ID, "1234"); ok {
		t.Fatal("wrong pin accepted")
	}
	if ok, _ := st.CheckPin(kid.ID, ""); ok {
		t.Fatal("kid without pin unlocked")
	}

	// A child cannot start the test before it has the sneldiplomas.
	if _, err := st.StartRound(kid.ID, "tafels", "toets4", nil); err == nil {
		t.Fatal("locked toets started")
	}
	diploma := func(p Player, mode string, table, wrong int, ms int64) (Round, error) {
		r, err := st.StartRound(p.ID, "tafels", mode, json.RawMessage(fmt.Sprintf(`{"table":%d}`, table)))
		if err != nil {
			return r, err
		}
		var ts ToetsSettings
		json.Unmarshal(r.Settings, &ts)
		if len(ts.Sums) != 20 || ts.Table != table {
			t.Fatalf("diploma settings: %+v", ts)
		}
		for i, it := range ts.Sums {
			var a, b int
			fmt.Sscanf(it, "%dx%d", &a, &b)
			if b != table {
				t.Fatalf("sum %s in the diploma of table %d", it, table)
			}
			given := fmt.Sprint(a * b)
			if i < wrong {
				given = "0"
			}
			if _, err := st.Answer(r.ID, it, given, ms); err != nil {
				t.Fatal(err)
			}
		}
		res, err := st.FinishRound(r.ID)
		return res.Round, err
	}
	if _, err := diploma(kid, "sneldiploma", 3, 0, 1000); err == nil {
		t.Fatal("sneldiploma before the diploma")
	}
	if _, err := diploma(kid, "diploma", 11, 0, 1000); err == nil {
		t.Fatal("diploma of table 11")
	}
	if r, _ := diploma(kid, "diploma", 3, 2, 20000); *r.Passed || r.Mistakes != 2 {
		t.Fatalf("diploma with two mistakes passed: %+v", r)
	}
	// No time limit, one mistake allowed.
	if r, err := diploma(kid, "diploma", 3, 1, 20000); err != nil || !*r.Passed || r.Stars != 3 {
		t.Fatalf("diploma: %+v %v", r, err)
	}
	// The sneldiploma has a limit: too slow is wrong.
	if r, _ := diploma(kid, "sneldiploma", 3, 0, 7000); *r.Passed || r.Correct != 0 {
		t.Fatalf("slow sneldiploma passed: %+v", r)
	}
	for _, tb := range []int{1, 2, 3, 4, 5} {
		if tb != 3 {
			if r, err := diploma(kid, "diploma", tb, 0, 3000); err != nil || !*r.Passed {
				t.Fatalf("diploma %d: %+v %v", tb, r, err)
			}
		}
		if r, err := diploma(kid, "sneldiploma", tb, 2, 3000); err != nil || !*r.Passed {
			t.Fatalf("sneldiploma %d: %+v %v", tb, r, err)
		}
	}
	pr, _ := st.Progress(kid.ID, "tafels")
	if ts := pr.Toetsen["toets4"]; !ts.Locked || ts.Have != 5 || ts.Need != 6 || pr.Toetsen["toets5"].Need != 10 {
		t.Fatalf("lock with five sneldiplomas: %+v", pr.Toetsen)
	}
	if d := pr.Diplomas["diploma"]["3"]; d.Attempts != 2 || d.PassedAt == "" || pr.Diplomas["sneldiploma"]["3"].Attempts != 2 || len(pr.Diplomas["sneldiploma"]) != 5 {
		t.Fatalf("diploma stands: %+v", pr.Diplomas)
	}
	if _, err := st.StartRound(kid.ID, "tafels", "toets4", nil); err == nil {
		t.Fatal("toets started with five of six sneldiplomas")
	}
	diploma(kid, "diploma", 10, 0, 3000)
	diploma(kid, "sneldiploma", 10, 0, 3000)
	if pr, _ = st.Progress(kid.ID, "tafels"); pr.Toetsen["toets4"].Locked || !pr.Toetsen["toets5"].Locked {
		t.Fatalf("lock with six sneldiplomas: %+v", pr.Toetsen)
	}
	// A parent is never locked out.
	if pp, _ := st.Progress(par.ID, "tafels"); pp.Toetsen["toets4"].Locked || pp.Toetsen["toets5"].Locked {
		t.Fatalf("parent locked out: %+v", pp.Toetsen)
	}
	if _, err := diploma(par, "sneldiploma", 7, 0, 1000); err != nil {
		t.Fatal(err)
	}
	// The rules of a diploma are fixed: a parent cannot change them, and
	// what an older version stored is not read.
	if err := st.SetToets("sneldiploma", 3); err == nil {
		t.Fatal("the mistakes of a diploma changed")
	}
	if err := st.putSetting("toets.sneldiploma", map[string]int{"limit_ms": 9000, "max_mistakes": 5}); err != nil {
		t.Fatal(err)
	}
	if ds, _ := st.Diplomas(); len(ds) != 2 || ds[0].LimitMS != 0 || ds[0].MaxMistakes != 1 || ds[1].LimitMS != 4500 || ds[1].MaxMistakes != 2 {
		t.Fatalf("diploma settings: %+v", ds)
	}

	play := func(p Player, wrongAt int, slowAt int) Round {
		r, err := st.StartRound(p.ID, "tafels", "toets4", nil)
		if err != nil {
			t.Fatal(err)
		}
		var ts ToetsSettings
		json.Unmarshal(r.Settings, &ts)
		if len(ts.Sums) != 60 || ts.LimitMS != 2500 {
			t.Fatalf("settings: %d sums, %d ms", len(ts.Sums), ts.LimitMS)
		}
		for i, it := range ts.Sums {
			var a, b int
			fmt.Sscanf(it, "%dx%d", &a, &b)
			given, ms := fmt.Sprint(a*b), int64(1500)
			if i == wrongAt {
				given = "0"
			}
			if i == slowAt {
				ms = 5000
			}
			if _, err := st.Answer(r.ID, it, given, ms); err != nil {
				t.Fatal(err)
			}
			if i == wrongAt || i == slowAt {
				break
			}
		}
		res, err := st.FinishRound(r.ID)
		if err != nil {
			t.Fatal(err)
		}
		return res.Round
	}
	// Passed without a mistake at 1.5 s per sum: three stars and the superster.
	if r := play(kid, -1, -1); r.Passed == nil || !*r.Passed || r.Stars != 4 || r.Correct != 60 || r.AvgMS != 1500 {
		t.Fatalf("perfect toets: %+v", r)
	}
	if r := play(kid, -1, 10); r.Passed == nil || *r.Passed || r.Correct != 10 || r.Mistakes != 1 {
		t.Fatalf("too slow counts as wrong: %+v", r)
	}
	if r := play(par, 3, -1); *r.Passed {
		t.Fatalf("wrong answer passed: %+v", r)
	}
	if err := st.SetToets("toets4", 2); err != nil {
		t.Fatal(err)
	}
	if tt, _ := st.Toets("toets4"); tt.LimitMS != 2500 || tt.MaxMistakes != 2 {
		t.Fatalf("toets settings: %+v", tt)
	}
	board, _ := st.Rounds(0, "tafels", "toets4", "score", 10)
	for _, r := range board {
		if r.PlayerID == par.ID {
			t.Fatal("parent on the scoreboard")
		}
	}
	tot, _ := st.Totals("tafels")
	if len(tot) != 1 {
		t.Fatalf("totals: %d players", len(tot))
	}
	in, err := st.Insights(kid.ID, "tafels")
	if err != nil || in.Total.Answers != 351 || len(in.Toetsen) != 16 || in.Total.MedianMS != 3000 || len(in.Daily) != 1 {
		t.Fatalf("insights: %+v %v", in.Total, err)
	}
	if len(in.Weekly) != 1 || in.Weekly[0].Answers != 351 || in.Weekly[0].Days != 1 || in.Weekly[0].Week == 0 {
		t.Fatalf("weekly: %+v", in.Weekly)
	}
	parts := 0
	for _, tp := range in.Daily[0].Tables {
		parts += tp.Answers
	}
	if parts != 351 || in.Daily[0].Minutes <= 0 {
		t.Fatalf("daily per table: %d answers, %.2f min", parts, in.Daily[0].Minutes)
	}
	if err := st.SetPrize("toets4", "Cadeautje", "image/png", []byte("png")); err != nil {
		t.Fatal(err)
	}
	if p, _ := st.Prize("toets4"); p.Title != "Cadeautje" || !p.HasImage {
		t.Fatalf("prize: %+v", p)
	}
}

func TestStories(t *testing.T) {
	st, err := Open(filepath.Join(t.TempDir(), "Database", "AM_DB.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	p, _ := st.CreatePlayer(PlayerInput{Name: "Testkind", Groep: 4})
	for _, bad := range []string{`{"tables":[2]}`, `{"story":""}`, `{"story":"Niet Goed"}`} {
		if _, err := st.StartRound(p.ID, "tafels", "heks", json.RawMessage(bad)); err == nil {
			t.Fatalf("story round with settings %s started", bad)
		}
	}
	play := func(mode, story string, wrong int, ms int64) int {
		r, err := st.StartRound(p.ID, "tafels", mode, json.RawMessage(`{"tables":[2],"story":"`+story+`"}`))
		if err != nil {
			t.Fatal(err)
		}
		for i := 0; i < wrong; i++ {
			st.Answer(r.ID, "4x2", "9", ms)
		}
		for i := 0; i < 16; i++ {
			st.Answer(r.ID, "3x2", "6", ms)
		}
		res, err := st.FinishRound(r.ID)
		if err != nil {
			t.Fatal(err)
		}
		return res.Round.Stars
	}
	play("heks", "sterren", 3, 2000)
	// Without a mistake but slow: three stars. Fast as well: the superster.
	if got := play("heks", "sterren", 0, 5000); got != 3 {
		t.Fatalf("slow round without mistakes: %d stars", got)
	}
	play("heks", "drank", 6, 2000)
	// The other story lines are modes of their own.
	if got := play("elf", "elf-brief", 0, 2000); got != 4 {
		t.Fatalf("perfect round: %d stars", got)
	}
	if got := play("eenhoorn", "eh-regenboog", 1, 2000); got != 3 {
		t.Fatalf("fast round with a mistake: %d stars", got)
	}
	// A round that was stopped halfway does not count.
	if _, err := st.StartRound(p.ID, "tafels", "heks", json.RawMessage(`{"story":"kooi"}`)); err != nil {
		t.Fatal(err)
	}
	prog, err := st.Progress(p.ID, "tafels")
	if err != nil {
		t.Fatal(err)
	}
	if len(prog.Stories) != 4 || prog.Stories["sterren"].Finished != 2 || prog.Stories["sterren"].BestStars != 3 || prog.Stories["drank"].BestStars != 1 {
		t.Fatalf("stories: %+v", prog.Stories)
	}
	if prog.Stories["elf-brief"].BestStars != 4 || prog.Stories["eh-regenboog"].Finished != 1 || prog.Best["elf"] == 0 {
		t.Fatalf("story lines: %+v %+v", prog.Stories, prog.Best)
	}
	if pl, _ := st.GetPlayer(p.ID); pl.Stars != 2+3+1+4+3 {
		t.Fatalf("total stars: %d", pl.Stars)
	}
	if prog.Best["heks"] == 0 || prog.Stories["sterren"].BestScore != prog.Best["heks"] {
		t.Fatalf("best: %+v %+v", prog.Best, prog.Stories)
	}
}

// After two sneldiploma attempts in a row that were not passed, a child
// first practises the table in a game.
func TestPractiseFirst(t *testing.T) {
	st, err := Open(filepath.Join(t.TempDir(), "Database", "AM_DB.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	kid, _ := st.CreatePlayer(PlayerInput{Name: "Testkind", Groep: 4})
	par, _ := st.CreatePlayer(PlayerInput{Name: "Ouder", Role: RoleParent, Pin: "4321"})
	// attempt plays a diploma with the first sums wrong; with stop it is left unfinished.
	attempt := func(p Player, mode string, table, wrong int, stop bool) (FinishResult, error) {
		r, err := st.StartRound(p.ID, "tafels", mode, json.RawMessage(fmt.Sprintf(`{"table":%d}`, table)))
		if err != nil {
			return FinishResult{}, err
		}
		var ts ToetsSettings
		json.Unmarshal(r.Settings, &ts)
		for i, it := range ts.Sums {
			var a, b int
			fmt.Sscanf(it, "%dx%d", &a, &b)
			given := fmt.Sprint(a * b)
			if i < wrong {
				given = "0"
			}
			if _, err := st.Answer(r.ID, it, given, 1000); err != nil {
				t.Fatal(err)
			}
			if stop && i+1 >= wrong {
				return FinishResult{}, nil
			}
		}
		return st.FinishRound(r.ID)
	}
	// practise gives n right answers to sums of a table in a Regenboogreis.
	practise := func(table, n int) {
		r, err := st.StartRound(kid.ID, "tafels", "reis", json.RawMessage(fmt.Sprintf(`{"tables":[%d]}`, table)))
		if err != nil {
			t.Fatal(err)
		}
		for i := 0; i < n; i++ {
			a := i%10 + 1
			if _, err := st.Answer(r.ID, fmt.Sprintf("%dx%d", a, table), fmt.Sprint(a*table), 2000); err != nil {
				t.Fatal(err)
			}
		}
		st.Answer(r.ID, fmt.Sprintf("3x%d", table), "0", 2000) // a wrong answer does not count
		st.FinishRound(r.ID)
	}
	left := func(table int) int {
		pr, err := st.Progress(kid.ID, "tafels")
		if err != nil {
			t.Fatal(err)
		}
		return pr.Diplomas["sneldiploma"][fmt.Sprint(table)].PractiseLeft
	}
	for _, tb := range []int{2, 3} {
		if res, err := attempt(kid, "diploma", tb, 0, false); err != nil || !*res.Round.Passed {
			t.Fatalf("diploma %d: %+v %v", tb, res.Round, err)
		}
	}
	// The untimed diploma has no such rule.
	attempt(kid, "diploma", 4, 3, false)
	attempt(kid, "diploma", 4, 3, false)
	if _, err := attempt(kid, "diploma", 4, 0, false); err != nil {
		t.Fatalf("third diploma attempt: %v", err)
	}

	if res, err := attempt(kid, "sneldiploma", 2, 3, false); err != nil || *res.Round.Passed || res.PractiseLeft != 0 || left(2) != 0 {
		t.Fatalf("first failed attempt: %+v %v", res, err)
	}
	if res, err := attempt(kid, "sneldiploma", 2, 3, false); err != nil || res.PractiseLeft != 10 || left(2) != 10 {
		t.Fatalf("second failed attempt: %+v %v", res, err)
	}
	if _, err := attempt(kid, "sneldiploma", 2, 0, false); err == nil {
		t.Fatal("third attempt without practice")
	}
	// Another table is still open, and so is the same table for a parent.
	if res, err := attempt(kid, "sneldiploma", 3, 0, false); err != nil || !*res.Round.Passed {
		t.Fatalf("other table: %+v %v", res.Round, err)
	}
	attempt(par, "sneldiploma", 2, 3, false)
	attempt(par, "sneldiploma", 2, 3, false)
	if _, err := attempt(par, "sneldiploma", 2, 3, false); err != nil {
		t.Fatalf("parent: %v", err)
	}
	// Practice of another table does not count; nine right answers are not enough.
	practise(3, 12)
	practise(2, 9)
	if left(2) != 1 {
		t.Fatalf("after nine sums: %d left", left(2))
	}
	practise(2, 1)
	if left(2) != 0 {
		t.Fatalf("after ten sums: %d left", left(2))
	}
	// Two new attempts; a stopped attempt with a wrong answer is one of them.
	if res, err := attempt(kid, "sneldiploma", 2, 3, false); err != nil || res.PractiseLeft != 0 {
		t.Fatalf("attempt after practice: %+v %v", res, err)
	}
	if _, err := attempt(kid, "sneldiploma", 2, 1, true); err != nil || left(2) != 10 {
		t.Fatalf("stopped attempt: %v, %d left", err, left(2))
	}
	// Practice after one failed attempt starts the count again.
	practise(2, 10)
	attempt(kid, "sneldiploma", 2, 3, false)
	practise(2, 10)
	if res, err := attempt(kid, "sneldiploma", 2, 3, false); err != nil || res.PractiseLeft != 0 {
		t.Fatalf("attempt with practice in between: %+v %v", res, err)
	}
	// With the diploma there is nothing left to practise for.
	if res, err := attempt(kid, "sneldiploma", 2, 0, false); err != nil || !*res.Round.Passed {
		t.Fatalf("passing: %+v %v", res.Round, err)
	}
	attempt(kid, "sneldiploma", 2, 3, false)
	attempt(kid, "sneldiploma", 2, 3, false)
	if left(2) != 0 {
		t.Fatalf("practice asked for a diploma the child has: %d", left(2))
	}
}

// The tables of 6, 7, 8 and 9 stay closed for a child until it passed the
// Tafeltoets groep 4.
func TestLockedTables(t *testing.T) {
	st, err := Open(filepath.Join(t.TempDir(), "Database", "AM_DB.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	kid, _ := st.CreatePlayer(PlayerInput{Name: "Testkind", Groep: 5})
	par, _ := st.CreatePlayer(PlayerInput{Name: "Ouder", Role: RoleParent, Pin: "4321"})
	start := func(p Player, mode, settings string) error {
		_, err := st.StartRound(p.ID, "tafels", mode, json.RawMessage(settings))
		return err
	}
	locked := func(p Player) map[string]string {
		pr, err := st.Progress(p.ID, "tafels")
		if err != nil {
			t.Fatal(err)
		}
		return pr.LockedTables
	}
	if got := locked(kid); len(got) != 4 || got["6"] != "toets4" || got["9"] != "toets4" || got["5"] != "" {
		t.Fatalf("locked tables of a child: %v", got)
	}
	if got := locked(par); len(got) != 0 {
		t.Fatalf("locked tables of a parent: %v", got)
	}
	for _, c := range []struct{ mode, settings string }{
		{"reis", `{"tables":[2,6]}`}, {"jacht", `{"tables":[9]}`}, {"heks", `{"tables":[7],"story":"sterren"}`}, {"diploma", `{"table":8}`},
	} {
		if err := start(kid, c.mode, c.settings); err == nil {
			t.Fatalf("%s with a closed table started: %s", c.mode, c.settings)
		}
		if err := start(par, c.mode, c.settings); err != nil {
			t.Fatalf("a parent is never locked out: %s %s: %v", c.mode, c.settings, err)
		}
	}
	if err := start(kid, "reis", `{"tables":[1,2,3,4,5,10]}`); err != nil {
		t.Fatalf("the open tables: %v", err)
	}
	// The child passes the Tafeltoets groep 4: the tables open.
	if _, err := st.db.Exec(`INSERT INTO rounds (player_id, subject, exercise, mode, settings, started, finished, correct, passed) VALUES (?, 'rekenen', 'tafels', 'toets4', '{}', ?, ?, 60, 1)`, kid.ID, now(), now()); err != nil {
		t.Fatal(err)
	}
	if got := locked(kid); len(got) != 0 {
		t.Fatalf("locked tables after the test: %v", got)
	}
	if err := start(kid, "reis", `{"tables":[2,6]}`); err != nil {
		t.Fatalf("an opened table: %v", err)
	}
	if err := start(kid, "diploma", `{"table":8}`); err != nil {
		t.Fatalf("the diploma of an opened table: %v", err)
	}
}

func TestMazes(t *testing.T) {
	st, err := Open(filepath.Join(t.TempDir(), "Database", "AM_DB.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	p, _ := st.CreatePlayer(PlayerInput{Name: "Testkind", Groep: 4})
	for _, bad := range []string{`{}`, `{"level":0}`, `{"level":"x"}`} {
		if _, err := st.StartRound(p.ID, "tafels", "doolhof", json.RawMessage(bad)); err == nil {
			t.Errorf("settings %s: a maze without a level was started", bad)
		}
	}
	mazes := func() int {
		prog, err := st.Progress(p.ID, "tafels")
		if err != nil {
			t.Fatal(err)
		}
		return prog.Mazes
	}
	for level := 1; level <= 2; level++ {
		r, err := st.StartRound(p.ID, "tafels", "doolhof", json.RawMessage(fmt.Sprintf(`{"tables":[2],"level":%d}`, level)))
		if err != nil {
			t.Fatal(err)
		}
		// Sent twice (the network failed), stored once.
		for range 2 {
			if _, err := st.AnswerOnce(r.ID, "3x2", "6", 2000, 1); err != nil {
				t.Fatal(err)
			}
		}
		if got := mazes(); got != level-1 {
			t.Errorf("a maze that is not finished counts: %d", got)
		}
		if fin, err := st.FinishRound(r.ID); err != nil || fin.Round.Correct != 1 {
			t.Fatalf("finish: %+v %v", fin, err)
		}
		if got := mazes(); got != level {
			t.Errorf("mazes %d, want %d", got, level)
		}
	}
}

// TestMazeHasNoTimes: the answers of a maze are practice, but they leave
// the maps, Toetsklaar and every time alone, also those of mazes that were
// played before the times went.
func TestMazeHasNoTimes(t *testing.T) {
	path := filepath.Join(t.TempDir(), "Database", "AM_DB.db")
	st, err := Open(path)
	if err != nil {
		t.Fatal(err)
	}
	p, _ := st.CreatePlayer(PlayerInput{Name: "Testkind", Groep: 4})
	play := func(mode, settings string, finish bool, answers ...[2]string) Round {
		r, err := st.StartRound(p.ID, "tafels", mode, json.RawMessage(settings))
		if err != nil {
			t.Fatal(err)
		}
		for _, a := range answers {
			if _, err := st.Answer(r.ID, a[0], a[1], 2000); err != nil {
				t.Fatal(err)
			}
		}
		if finish {
			fin, err := st.FinishRound(r.ID)
			if err != nil {
				t.Fatal(err)
			}
			return fin.Round
		}
		return r
	}
	six := [2]string{"3x2", "6"}
	play("reis", `{"tables":[2]}`, true, six, six, six)
	maze := play("doolhof", `{"tables":[2],"level":1}`, true, six, [2]string{"3x2", "5"}, [2]string{"4x2", "8"})
	if maze.AvgMS != 0 || maze.Correct != 2 || maze.Mistakes != 1 {
		t.Errorf("maze round: %+v", maze)
	}
	if clean := play("doolhof", `{"tables":[2],"level":2}`, true, six); clean.Stars != 3 {
		t.Errorf("a maze without a mistake: %d stars, want 3", clean.Stars)
	}
	check := func(when string) {
		t.Helper()
		prog, err := st.Progress(p.ID, "tafels")
		if err != nil {
			t.Fatal(err)
		}
		if prog.Answers != 7 || prog.Correct != 6 {
			t.Errorf("%s: %d answers, %d right; a maze counts as practice", when, prog.Answers, prog.Correct)
		}
		if len(prog.Cells) != 1 || prog.Cells[0].Item != "3x2" || prog.Cells[0].RecentMS != 2000 || len(prog.Cells[0].Recent) != 3 || len(prog.Tricky) != 0 {
			t.Errorf("%s: the maze is on the map: %+v", when, prog.Cells)
		}
		in, err := st.Insights(p.ID, "tafels")
		if err != nil {
			t.Fatal(err)
		}
		if in.Total.Answers != 7 || in.Total.Timed != 3 || in.Total.MedianMS != 2000 || in.Klaar.Ready != 1 {
			t.Errorf("%s: insights %+v, toetsklaar %+v", when, in.Total, in.Klaar)
		}
		for _, it := range in.Items {
			if it.Item == "4x2" && (it.Answers != 1 || it.Level != "nieuw" || it.RecentMS != 0) {
				t.Errorf("%s: a sum of a maze only: %+v", when, it)
			}
		}
	}
	check("new")
	// A database of before: with times in the mazes.
	if _, err := st.db.Exec(`UPDATE answers SET ms = 9000 WHERE round_id = ?; ALTER TABLE players DROP COLUMN pin_always; PRAGMA user_version = 3`, maze.ID); err != nil {
		t.Fatal(err)
	}
	st.Close()
	if st, err = Open(path); err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	check("migrated")
}

func TestBusyMS(t *testing.T) {
	got := busyMS([]string{"2026-01-05 10:00:00", "2026-01-05 10:00:10", "2026-01-05 10:09:00", ""}, 120000)
	if got != 130000 {
		t.Errorf("busyMS %d, want 130000", got)
	}
}
