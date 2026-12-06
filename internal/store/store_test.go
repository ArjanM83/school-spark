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
	if r := play(kid, -1, -1); r.Passed == nil || !*r.Passed || r.Stars != 3 || r.Correct != 60 || r.AvgMS != 1500 {
		t.Fatalf("perfect toets: %+v", r)
	}
	if r := play(kid, -1, 10); r.Passed == nil || *r.Passed || r.Correct != 10 || r.Mistakes != 1 {
		t.Fatalf("too slow counts as wrong: %+v", r)
	}
	if r := play(par, 3, -1); *r.Passed {
		t.Fatalf("wrong answer passed: %+v", r)
	}
	if err := st.SetToets("toets4", 3000, 2); err != nil {
		t.Fatal(err)
	}
	if tt, _ := st.Toets("toets4"); tt.LimitMS != 3000 || tt.MaxMistakes != 2 {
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
	if err != nil || in.Total.Answers != 71 || len(in.Toetsen) != 2 || in.Total.MedianMS != 1500 || len(in.Daily) != 1 {
		t.Fatalf("insights: %+v %v", in.Total, err)
	}
	if err := st.SetPrize("toets4", "Cadeautje", "image/png", []byte("png")); err != nil {
		t.Fatal(err)
	}
	if p, _ := st.Prize("toets4"); p.Title != "Cadeautje" || !p.HasImage {
		t.Fatalf("prize: %+v", p)
	}
}
