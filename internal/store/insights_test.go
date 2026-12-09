package store

import (
	"encoding/json"
	"fmt"
	"path/filepath"
	"testing"
)

func TestMonday(t *testing.T) {
	for day, want := range map[string]string{
		"2026-12-07": "2026-12-07", // a Monday
		"2026-12-09": "2026-12-07",
		"2026-12-13": "2026-12-07", // Sunday ends the week
		"2027-01-01": "2026-12-28",
	} {
		if got := monday(day); got != want {
			t.Errorf("monday(%s) = %s, want %s", day, got, want)
		}
	}
}

// TestToetsklaar: a sum is ready after three right answers with a median
// within the limit; an answer in the tafeldiploma does not count, a wrong
// one among the last three undoes it. Within 4 s it is bijna, slower
// neither.
func TestToetsklaar(t *testing.T) {
	st, err := Open(filepath.Join(t.TempDir(), "Database", "AM_DB.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	kid, _ := st.CreatePlayer(PlayerInput{Name: "Testkind", Groep: 4})
	play := func(mode string, settings string, answers ...[3]string) {
		r, err := st.StartRound(kid.ID, "tafels", mode, json.RawMessage(settings))
		if err != nil {
			t.Fatal(err)
		}
		for _, a := range answers {
			var ms int64
			fmt.Sscan(a[2], &ms)
			if _, err := st.Answer(r.ID, a[0], a[1], ms); err != nil {
				t.Fatal(err)
			}
		}
		if _, err := st.FinishRound(r.ID); err != nil {
			t.Fatal(err)
		}
	}
	fast := [3]string{"2x3", "6", "1500"}
	slow := [3]string{"3x3", "9", "7000"}
	near := [3]string{"4x3", "12", "3500"}
	play("reis", `{"tables":[3]}`, fast, fast, slow, slow, slow, near, near, near)
	in, err := st.Insights(kid.ID, "tafels")
	if err != nil {
		t.Fatal(err)
	}
	if k := in.Klaar; k.Toets != "toets4" || k.Total != 60 || k.LimitMS != 2500 || k.NearMS != 4000 || k.Ready != 0 || k.Near != 1 {
		t.Fatalf("two fast answers are not enough yet: %+v", k)
	}
	play("reis", `{"tables":[3]}`, fast)
	in, _ = st.Insights(kid.ID, "tafels")
	if in.Klaar.Ready != 1 || in.Daily[0].Ready != 1 || in.Weekly[0].Ready != 1 || in.Daily[0].Near != 1 {
		t.Fatalf("2x3 ready, 3x3 too slow: %+v, day %d", in.Klaar, in.Daily[0].Ready)
	}
	play("reis", `{"tables":[3]}`, [3]string{"2x3", "5", "1500"})
	if in, _ = st.Insights(kid.ID, "tafels"); in.Klaar.Ready != 0 {
		t.Fatalf("a wrong answer undoes it: %+v", in.Klaar)
	}
}
