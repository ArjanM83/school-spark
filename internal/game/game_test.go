package game

import (
	"fmt"
	"math/rand/v2"
	"testing"
)

func TestCheckTafel(t *testing.T) {
	ok, exp, valid := Exercises["tafels"].Check("3x7", " 21 ")
	if !ok || exp != "21" || !valid {
		t.Fatalf("3x7=21: got %v %q %v", ok, exp, valid)
	}
	if ok, _, _ := Exercises["tafels"].Check("3x7", "24"); ok {
		t.Fatal("3x7=24 must be wrong")
	}
	if _, _, valid := Exercises["tafels"].Check("3*7", "21"); valid {
		t.Fatal("3*7 is not a valid item")
	}
}

func TestPointsAndStars(t *testing.T) {
	if p := Points(true, 2000, 1); p != 15 {
		t.Fatalf("fast first answer: %d", p)
	}
	if p := Points(true, 9000, 4); p != 14 {
		t.Fatalf("slow answer, streak 4: %d", p)
	}
	if p := Points(true, 0, 4); p != 14 {
		t.Fatalf("answer without a time, streak 4: %d", p)
	}
	if p := Points(false, 1000, 0); p != 0 {
		t.Fatalf("wrong answer: %d", p)
	}
	cases := []struct {
		mode              string
		correct, mistakes int
		want              int
	}{
		{"reis", 15, 1, 3}, {"reis", 15, 4, 2}, {"reis", 15, 5, 1}, {"reis", 0, 3, 0},
		{"jacht", 12, 5, 3}, {"jacht", 7, 0, 2}, {"jacht", 1, 0, 1},
		{"lastig", 10, 0, 3}, {"lastig", 10, 2, 2}, {"lastig", 10, 3, 1},
		{"heks", 16, 1, 3}, {"heks", 16, 4, 2}, {"heks", 16, 5, 1},
		{"elf", 16, 0, 3}, {"eenhoorn", 16, 5, 1},
		{"doolhof", 18, 2, 3}, {"doolhof", 18, 5, 2}, {"doolhof", 18, 6, 1}, {"doolhof", 0, 2, 0},
	}
	for _, c := range cases {
		if got := Stars(c.mode, c.correct, c.mistakes); got != c.want {
			t.Errorf("Stars(%s,%d,%d)=%d want %d", c.mode, c.correct, c.mistakes, got, c.want)
		}
	}
	// The superster: three stars, no mistakes and fast.
	supers := []struct {
		mode                     string
		stars, correct, mistakes int
		avgMS                    int64
		want                     bool
	}{
		{"reis", 3, 15, 0, 2800, true}, {"reis", 3, 15, 0, 3049, true}, {"reis", 3, 15, 0, 3050, false},
		{"reis", 3, 15, 1, 2000, false}, {"reis", 2, 15, 0, 2000, false}, {"reis", 3, 15, 0, 0, false},
		{"heks", 3, 16, 0, 3000, true}, {"elf", 3, 16, 0, 4000, false}, {"lastig", 3, 10, 0, 2500, true},
		{"jacht", 3, 20, 0, 3000, true}, {"jacht", 3, 19, 0, 1000, false}, {"jacht", 3, 25, 1, 1000, false},
		{"toets4", 3, 60, 0, 1800, true}, {"diploma", 3, 19, 1, 1500, false}, {"sneldiploma", 3, 20, 0, 3400, false},
	}
	for _, c := range supers {
		if got := Super(c.mode, c.stars, c.correct, c.mistakes, c.avgMS); got != c.want {
			t.Errorf("Super(%s,%d,%d,%d,%d)=%v want %v", c.mode, c.stars, c.correct, c.mistakes, c.avgMS, got, c.want)
		}
	}
	// The tables a later test adds open with the test before it.
	gates := TableGates()
	if len(gates) != 4 || gates[6] != "toets4" || gates[9] != "toets4" || gates[5] != "" || gates[10] != "" {
		t.Errorf("TableGates: %v", gates)
	}
	for _, m := range StoryModes {
		if _, ok := Modes[m]; !ok || !IsStory(m) || IsTest(m) {
			t.Errorf("story mode %q is not a game mode", m)
		}
	}
	for key, want := range map[string]bool{"sterren": true, "verhaal-2": true, "": false, "Sterren": false, "a b": false} {
		if got := StoryKey(key); got != want {
			t.Errorf("StoryKey(%q)=%v want %v", key, got, want)
		}
	}
}

func TestMastery(t *testing.T) {
	at := []Attempt{
		{Item: "3x7", Correct: false, MS: 5000}, {Item: "3x7", Correct: false, MS: 5000}, {Item: "3x7", Correct: true, MS: 4000},
		{Item: "2x5", Correct: true, MS: 1500}, {Item: "2x5", Correct: true, MS: 2000}, {Item: "2x5", Correct: true, MS: 1800},
		{Item: "4x4", Correct: true, MS: 7000},
		{Item: "6x2", Correct: true, MS: 3000}, {Item: "6x2", Correct: false, MS: 3000}, {Item: "6x2", Correct: true, MS: 3000}, {Item: "6x2", Correct: true, MS: 3000},
	}
	cells := Mastery(at)
	want := map[string]string{"3x7": LevelHard, "2x5": LevelSuper, "4x4": LevelPractice, "6x2": LevelPractice}
	for item, lvl := range want {
		if cells[item].Level != lvl {
			t.Errorf("%s: level %s want %s", item, cells[item].Level, lvl)
		}
	}
	tr := Tricky(cells)
	if len(tr) != 3 || tr[0].Item != "3x7" {
		t.Fatalf("tricky order: %+v", tr)
	}
}

// TestRecentMS: the median of the latest five right answers, older right
// answers count when there were mistakes in between, as on the time map.
func TestRecentMS(t *testing.T) {
	at := []Attempt{
		{Item: "7x4", Correct: true, MS: 30000},
		{Item: "7x4", Correct: true, MS: 9000}, {Item: "7x4", Correct: false, MS: 4000}, {Item: "7x4", Correct: true, MS: 2000},
		{Item: "7x4", Correct: false, MS: 3000}, {Item: "7x4", Correct: true, MS: 1800}, {Item: "7x4", Correct: true, MS: 2600},
		{Item: "8x4", Correct: false, MS: 6000},
		{Item: "2x4", Correct: true, MS: 2000}, {Item: "2x4", Correct: true, MS: 3000},
	}
	cells := Mastery(at)
	for item, want := range map[string]int64{"7x4": 2600, "8x4": 0, "2x4": 2500} {
		if got := cells[item].RecentMS; got != want {
			t.Errorf("%s: recent_ms %d want %d", item, got, want)
		}
	}
}

func TestUnicornsOrdered(t *testing.T) {
	seen := map[string]bool{}
	for i, u := range Unicorns {
		if seen[u.Key] {
			t.Fatalf("duplicate key %s", u.Key)
		}
		seen[u.Key] = true
		if i > 0 && u.Need <= Unicorns[i-1].Need {
			t.Fatalf("%s must need more stars than %s", u.Key, Unicorns[i-1].Key)
		}
	}
	if Unicorns[0].Need != 0 {
		t.Fatal("the first unicorn is free")
	}
}

func TestToetsSums(t *testing.T) {
	rnd := rand.New(rand.NewPCG(1, 2))
	g4 := Toetsen["toets4"].Sums(rnd)
	if len(g4) != 60 {
		t.Fatalf("toets4 has %d sums", len(g4))
	}
	seen := map[string]bool{}
	for _, it := range g4 {
		if seen[it] {
			t.Fatalf("duplicate %s", it)
		}
		seen[it] = true
		if _, tb, err := ParseTafel(it); err != nil || tb == 6 || tb == 7 || tb == 8 || tb == 9 {
			t.Fatalf("bad item %s", it)
		}
	}
	g5 := Toetsen["toets5"].Sums(rnd)
	focus := 0
	for _, it := range g5 {
		_, tb, _ := ParseTafel(it)
		if tb >= 6 && tb <= 9 {
			focus++
		}
	}
	if len(g5) != 60 || focus != 40 {
		t.Fatalf("toets5: %d sums, %d focus", len(g5), focus)
	}
	if n4, n5 := Toetsen["toets4"].Need(), Toetsen["toets5"].Need(); fmt.Sprint(n4) != "[1 2 3 4 5 10]" || len(n5) != 10 {
		t.Fatalf("need: %v %v", n4, n5)
	}
	for i := 0; i < 50; i++ {
		d := DiplomaSums(7, rnd)
		count := map[string]int{}
		for j, it := range d {
			count[it]++
			if _, tb, err := ParseTafel(it); err != nil || tb != 7 || (j > 0 && d[j-1] == it) {
				t.Fatalf("bad diploma sums %v", d)
			}
		}
		if len(d) != 20 || len(count) != 10 {
			t.Fatalf("diploma has %d sums, %d different", len(d), len(count))
		}
	}
	if !IsTest("diploma") || !IsTest("toets4") || IsTest("reis") || IsToets("sneldiploma") {
		t.Fatal("IsTest")
	}
	if ToetsStars(true, 60, 60) != 3 || ToetsStars(false, 40, 60) != 2 || ToetsStars(false, 20, 60) != 1 || ToetsStars(false, 5, 60) != 0 {
		t.Fatal("toets stars")
	}
}
