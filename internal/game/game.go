// Package game holds the rules that do not depend on storage: which
// exercises exist and how an answer is checked, how many points an answer
// is worth, how many stars a round earns, the unicorns a player can
// collect, and how well a player masters each item.
//
// An exercise is identified by a key ("tafels"). Every answer is stored
// with an item key that the exercise understands ("3x7": three times the
// table of seven). New exercises (spelling, adding up to 100, telling the
// time) register here with their own checker; storage, rounds, points,
// stars and the scoreboard work for every exercise alike.
package game

import (
	"fmt"
	"math/rand/v2"
	"slices"
	"strconv"
	"strings"
)

// Exercise checks answers for one kind of practice.
type Exercise struct {
	Key     string
	Subject string // "rekenen" or "taal"
	Title   string
	// Check returns whether given is right for item, and the right answer.
	// ok is false when the item itself is not valid for this exercise.
	Check func(item, given string) (correct bool, expected string, ok bool)
}

// Exercises is the registry of exercises the server can check.
var Exercises = map[string]Exercise{
	"tafels": {Key: "tafels", Subject: "rekenen", Title: "Keersommen (tafels)", Check: checkTafel},
}

// ParseTafel splits a tables item "AxT" (A times the table of T).
func ParseTafel(item string) (a, t int, err error) {
	parts := strings.Split(strings.ToLower(strings.TrimSpace(item)), "x")
	if len(parts) != 2 {
		return 0, 0, fmt.Errorf("item %q is not of the form AxT", item)
	}
	a, err1 := strconv.Atoi(parts[0])
	t, err2 := strconv.Atoi(parts[1])
	if err1 != nil || err2 != nil || a < 0 || a > 12 || t < 1 || t > 12 {
		return 0, 0, fmt.Errorf("item %q is out of range", item)
	}
	return a, t, nil
}

func checkTafel(item, given string) (bool, string, bool) {
	a, t, err := ParseTafel(item)
	if err != nil {
		return false, "", false
	}
	expected := strconv.Itoa(a * t)
	return strings.TrimSpace(given) == expected, expected, true
}

// MissingDigit reports whether given is a right answer that was not typed to
// the end: its first digit (or digits), with at least one still missing, as
// "1" for 4 x 4 when the 6 did not come through before OK. That is a slip of
// the keys and says nothing about the sum, so it counts neither as right nor
// as wrong (see store.AnswerOnce).
func MissingDigit(given, expected string) bool {
	given = strings.TrimSpace(given)
	return given != "" && len(given) < len(expected) && strings.HasPrefix(expected, given)
}

// Modes are the ways to play a round. The names are shown in the game.
var Modes = map[string]string{
	"reis":   "Regenboogreis",
	"jacht":  "Sterrenjacht",
	"lastig": "Lastige sommen",
	// Stories in chapters; every chapter asks a few sums (see StoryModes).
	"heks":     "Heksenbos",
	"elf":      "Elfendorp",
	"eenhoorn": "Eenhoornvallei",
	// A maze: every step to a new place costs a sum (see MazeMode).
	"doolhof": "Doolhof",
	"toets4":  "Toets groep 4",
	"toets5":  "Toets groep 5",
	// One table at a time, the steps towards a test (see Diploma).
	"diploma":     "Tafeldiploma",
	"sneldiploma": "Sneldiploma",
}

// Toets is a times-tables test: a fixed list of sums, a time limit per sum
// and a number of mistakes that is still allowed. A sum answered after the
// limit counts as wrong. The test is passed when every sum was answered
// with at most MaxMistakes wrong. LimitMS is fixed; MaxMistakes is a
// default the parent can change (stored in the settings table).
type Toets struct {
	Key         string `json:"key"`
	Title       string `json:"title"`
	Groep       int    `json:"groep"`
	Tables      []int  `json:"tables"` // every sum of these tables
	Focus       []int  `json:"focus"`  // with Extra: all sums of Focus plus Extra sums from Tables
	Extra       int    `json:"extra"`
	LimitMS     int    `json:"limit_ms"`
	MaxMistakes int    `json:"max_mistakes"`
}

// Toetsen are the tests, by mode key.
var Toetsen = map[string]Toets{
	"toets4": {Key: "toets4", Title: "Tafeltoets groep 4", Groep: 4, Tables: []int{1, 2, 3, 4, 5, 10}, LimitMS: 2500},
	"toets5": {Key: "toets5", Title: "Tafeltoets groep 5", Groep: 5, Tables: []int{1, 2, 3, 4, 5, 10}, Focus: []int{6, 7, 8, 9}, Extra: 20, LimitMS: 2500},
}

// ToetsKeys is the display order of the tests.
var ToetsKeys = []string{"toets4", "toets5"}

// IsToets reports whether a mode is a test.
func IsToets(mode string) bool { _, ok := Toetsen[mode]; return ok }

// Sums returns the shuffled list of items of a test: every sum A x T with
// A 1..10 for the tables (or the focus tables plus Extra random sums of the
// other tables). Two sums of the same table never follow each other when
// that can be avoided.
func (t Toets) Sums(rnd *rand.Rand) []string {
	all := func(tables []int) []string {
		var out []string
		for _, tb := range tables {
			for a := 1; a <= 10; a++ {
				out = append(out, fmt.Sprintf("%dx%d", a, tb))
			}
		}
		return out
	}
	var items []string
	if len(t.Focus) > 0 {
		items = all(t.Focus)
		rest := all(t.Tables)
		rnd.Shuffle(len(rest), func(i, j int) { rest[i], rest[j] = rest[j], rest[i] })
		items = append(items, rest[:min(t.Extra, len(rest))]...)
	} else {
		items = all(t.Tables)
	}
	rnd.Shuffle(len(items), func(i, j int) { items[i], items[j] = items[j], items[i] })
	table := func(it string) string { return it[strings.Index(it, "x")+1:] }
	for i := 1; i < len(items); i++ {
		if table(items[i]) != table(items[i-1]) {
			continue
		}
		for j := i + 1; j < len(items); j++ {
			if table(items[j]) != table(items[i-1]) && (j+1 >= len(items) || table(items[i]) != table(items[j+1])) {
				items[i], items[j] = items[j], items[i]
				break
			}
		}
	}
	return items
}

// Need returns the tables whose sneldiploma a child needs before the test
// opens: every table the test asks, in the order of DiplomaPath.
func (t Toets) Need() []int {
	var out []int
	for _, tb := range DiplomaPath {
		if slices.Contains(t.Tables, tb) || slices.Contains(t.Focus, tb) {
			out = append(out, tb)
		}
	}
	return out
}

// TableGates tells which tables stay closed for a child, and which test
// opens them: the tables a test adds to the tests before it open when the
// test before it was passed. So the tables of 6, 7, 8 and 9 (new in the
// Tafeltoets groep 5) open with the Tafeltoets groep 4, and a child does
// not move on to them while the first tables are not mastered yet. The
// tables of the first test are always open.
func TableGates() map[int]string {
	gates := map[int]string{}
	seen := map[int]bool{}
	for i, key := range ToetsKeys {
		for _, tb := range Toetsen[key].Need() {
			if seen[tb] {
				continue
			}
			seen[tb] = true
			if i > 0 {
				gates[tb] = ToetsKeys[i-1]
			}
		}
	}
	return gates
}

// Diploma is a short test of one table, a step towards a Toets. Every
// table has two: the "diploma" (no time limit, to show the child knows the
// sums) and after that the "sneldiploma" (a roomy time limit, to show it
// knows them fairly fast). A child may start a Toets once it has the
// sneldiploma of every table of that test. LimitMS (0: no limit) and
// MaxMistakes are fixed here; a diploma has no settings.
//
// Tries and Practise keep a child from trying over and over: after Tries
// attempts in a row that were not passed, the diploma of that table stays
// closed until the child has given Practise right answers to sums of that
// table in the games (Tries 0: no such rule).
type Diploma struct {
	Key         string `json:"key"`
	Title       string `json:"title"`
	Count       int    `json:"count"` // number of sums
	LimitMS     int    `json:"limit_ms"`
	MaxMistakes int    `json:"max_mistakes"`
	Tries       int    `json:"tries"`
	Practise    int    `json:"practise"`
}

// diplomaRepeat is how often every sum of the table comes by in a diploma.
const diplomaRepeat = 2

// Diplomas are the two diplomas of a table, by mode key.
var Diplomas = map[string]Diploma{
	"diploma":     {Key: "diploma", Title: "Tafeldiploma", Count: 10 * diplomaRepeat, LimitMS: 0, MaxMistakes: 1},
	"sneldiploma": {Key: "sneldiploma", Title: "Sneldiploma", Count: 10 * diplomaRepeat, LimitMS: 4500, MaxMistakes: 2, Tries: 2, Practise: 10},
}

// DiplomaKeys is the order in which the diplomas of a table are earned.
var DiplomaKeys = []string{"diploma", "sneldiploma"}

// DiplomaPath is the order in which the tables are shown: simply 1 to 10,
// so two columns read 1 2, 3 4, 5 10. (An order easy to hard, 1 10 2 5 3 4,
// looked odd to a child.) The child is free to pick any of them.
var DiplomaPath = []int{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}

// IsDiploma reports whether a mode is a diploma of one table.
func IsDiploma(mode string) bool { _, ok := Diplomas[mode]; return ok }

// IsTest reports whether a round of this mode has a fixed list of sums and
// is passed or not: a Toets or a Diploma.
func IsTest(mode string) bool { return IsToets(mode) || IsDiploma(mode) }

// TestModes returns the keys of every Toets and Diploma, sorted. The other
// modes are the games, where a child practises.
func TestModes() []string {
	var out []string
	for k := range Modes {
		if IsTest(k) {
			out = append(out, k)
		}
	}
	slices.Sort(out)
	return out
}

// DiplomaSums returns the sums of a diploma: every sum A x table with A
// 1..10, diplomaRepeat times, shuffled per pass so that the same sum never
// comes twice in a row.
func DiplomaSums(table int, rnd *rand.Rand) []string {
	var items []string
	for pass := 0; pass < diplomaRepeat; pass++ {
		part := make([]string, 10)
		for a := 1; a <= 10; a++ {
			part[a-1] = fmt.Sprintf("%dx%d", a, table)
		}
		rnd.Shuffle(len(part), func(i, j int) { part[i], part[j] = part[j], part[i] })
		if n := len(items); n > 0 && items[n-1] == part[0] {
			part[0], part[1] = part[1], part[0]
		}
		items = append(items, part...)
	}
	return items
}

// MazeMode is the game in a maze. The round's settings hold its level
// ("level": 7): the levels go up by one with every maze that was finished,
// without end. The maze itself (its size, its world, the three animals to
// find) is made in the frontend.
const MazeMode = "doolhof"

// Timed reports whether the time of an answer means something in a mode.
// In a maze it does not: the player looks for the way while a sum is on
// the screen. Its answers are stored with ms 0 ("no time"), and an answer
// without a time counts as practice only: not for the mastery of a sum
// (the tafelkaart, the time map, the tricky sums), not for Toetsklaar and
// not for any speed.
func Timed(mode string) bool { return mode != MazeMode }

// StoryModes are the modes that tell a story, one per story line (witches,
// Christmas elves, unicorns): the round's settings name the story
// ("story": "sterren"). The stories themselves (text, chapters and
// drawings) live in the frontend; the server only keeps which ones a
// player finished. A story key is unique over all story lines.
var StoryModes = []string{"heks", "elf", "eenhoorn"}

// IsStory reports whether a mode tells a story.
func IsStory(mode string) bool { return slices.Contains(StoryModes, mode) }

// StoryKey reports whether key can name a story: 1 to 40 lower case
// letters, digits or dashes.
func StoryKey(key string) bool {
	if key == "" || len(key) > 40 {
		return false
	}
	for _, c := range key {
		if !(c >= 'a' && c <= 'z') && !(c >= '0' && c <= '9') && c != '-' {
			return false
		}
	}
	return true
}

// ToetsStars: 3 for passing, otherwise 2 for two thirds right and 1 for a
// third right.
func ToetsStars(passed bool, correct, total int) int {
	switch {
	case passed:
		return 3
	case total > 0 && correct*3 >= total*2:
		return 2
	case total > 0 && correct*3 >= total:
		return 1
	}
	return 0
}

// Points returns what a correct answer is worth: 10, plus a speed bonus,
// plus a bonus for a streak of three or more correct answers in a row
// (streak includes this answer). A wrong answer is worth nothing, and an
// answer without a time (ms 0, see Timed) has no speed bonus.
func Points(correct bool, ms int64, streak int) int {
	if !correct {
		return 0
	}
	p := 10
	switch {
	case ms <= 0:
	case ms <= 2500:
		p += 5
	case ms <= 4500:
		p += 3
	case ms <= 8000:
		p++
	}
	if streak >= 3 {
		p += min(streak, 10)
	}
	return p
}

// Stars returns 0 to 3 stars for a finished round. A perfect round earns
// a fourth one on top (see Super).
//
//   - reis (15 correct answers needed, a wrong one comes back later):
//     3 stars with at most 1 mistake, 2 with at most 4, otherwise 1.
//   - jacht (one minute, as many as possible): 3 stars from 12 correct,
//     2 from 7, 1 from 1.
//   - lastig (10 tricky sums): 3 stars without mistakes, 2 with at most 2,
//     otherwise 1.
//   - doolhof (a maze, about 15 to 25 sums): 3 stars with at most 2
//     mistakes, 2 with at most 5, otherwise 1. A little milder than reis,
//     because a mistake can make the way longer, so there are more sums.
//   - heks, elf, eenhoorn (a story, 16 correct answers needed, a wrong
//     one comes back later): as reis.
func Stars(mode string, correct, mistakes int) int {
	if correct == 0 {
		return 0
	}
	switch mode {
	case "jacht":
		switch {
		case correct >= 12:
			return 3
		case correct >= 7:
			return 2
		}
		return 1
	case "lastig":
		switch {
		case mistakes == 0:
			return 3
		case mistakes <= 2:
			return 2
		}
		return 1
	case MazeMode:
		switch {
		case mistakes <= 2:
			return 3
		case mistakes <= 5:
			return 2
		}
		return 1
	default:
		switch {
		case mistakes <= 1:
			return 3
		case mistakes <= 4:
			return 2
		}
		return 1
	}
}

// MaxStars is the most a round can earn: three stars and the superster.
const MaxStars = 4

// SuperMS and SuperJacht set the pace of a perfect round: on average at
// most SuperMS per sum, which in the one minute of a Sterrenjacht comes
// down to SuperJacht right answers.
const (
	SuperMS    = 3000
	SuperJacht = 20
)

// Super reports whether a round is perfect and earns the superster, the
// fourth star: it has its three stars (a test or diploma: passed), not a
// single mistake, and it was fast. avgMS is the average time of the
// answers, compared in tenths of a second as the game shows it ("3,0 s
// per som"); without times (0, see Timed) there is no superster. Three stars stay the full score of a round; the fourth is an
// extra that few rounds earn.
func Super(mode string, stars, correct, mistakes int, avgMS int64) bool {
	if stars < 3 || mistakes != 0 || correct == 0 {
		return false
	}
	if mode == "jacht" {
		return correct >= SuperJacht
	}
	return avgMS > 0 && (avgMS+50)/100 <= SuperMS/100
}

// Unicorn is one collectible unicorn. The frontend draws it from these
// colours; Need is the number of stars (over all rounds) that unlocks it.
type Unicorn struct {
	Key       string   `json:"key"`
	Name      string   `json:"name"`
	Need      int      `json:"need"`
	Body      string   `json:"body"`
	Snout     string   `json:"snout"`
	Mane      []string `json:"mane"`
	Horn      string   `json:"horn"`
	Accessory string   `json:"accessory"` // "", "star", "flower", "bow", "glasses", "crown", "moon", "heart", "butterfly", "snowflake", "bubbles", "planet", "rainbow", "tiara"
	Wings     bool     `json:"wings"`
	// The superspeciale unicorns, far beyond the first stable, have extras:
	// Special marks the card, Aura is a glow behind the head, Sparkle adds
	// twinkling stars and Rainbow colours horn and wings with the mane.
	Special bool   `json:"special,omitempty"`
	Aura    string `json:"aura,omitempty"`
	Sparkle bool   `json:"sparkle,omitempty"`
	Rainbow bool   `json:"rainbow,omitempty"`
}

// Unicorns is the stable, in order of unlocking. Keys are stored; never
// rename one.
var Unicorns = []Unicorn{
	{Key: "sterretje", Name: "Sterretje", Need: 0, Body: "#fff7fb", Snout: "#ffe3ef", Mane: []string{"#ff8fc7", "#c08bff", "#7cc8ff"}, Horn: "#ffd45c", Accessory: "star"},
	{Key: "wolkje", Name: "Wolkje", Need: 3, Body: "#f1f6ff", Snout: "#dfeaff", Mane: []string{"#9fd3ff", "#c9e8ff", "#7aa8ff"}, Horn: "#ffe48a"},
	{Key: "regenboog", Name: "Regenboog", Need: 7, Body: "#ffffff", Snout: "#fff0d9", Mane: []string{"#ff5f7e", "#ffa53b", "#ffe14d", "#5fdc8a", "#4fb4ff", "#a77bff"}, Horn: "#ffd45c", Accessory: "heart"},
	{Key: "bloesem", Name: "Bloesem", Need: 12, Body: "#fff0f5", Snout: "#ffdbe8", Mane: []string{"#ff9ec4", "#ffc4dc", "#ff6fa6"}, Horn: "#ffcf73", Accessory: "flower"},
	{Key: "glitter", Name: "Glitter", Need: 18, Body: "#f6ecff", Snout: "#ead6ff", Mane: []string{"#c77dff", "#ff7de9", "#7d8bff"}, Horn: "#f2f2ff", Accessory: "bow"},
	{Key: "zonnestraal", Name: "Zonnestraal", Need: 25, Body: "#fffbea", Snout: "#fff0b8", Mane: []string{"#ffb703", "#fb8500", "#ffd166"}, Horn: "#ff9f1c"},
	{Key: "snoepje", Name: "Snoepje", Need: 33, Body: "#e9fff7", Snout: "#d0fbe9", Mane: []string{"#ff7eb6", "#7ee0c3", "#ffd6ea"}, Horn: "#ff9cc8", Accessory: "glasses"},
	{Key: "maanlicht", Name: "Maanlicht", Need: 42, Body: "#e8ebff", Snout: "#d3d8ff", Mane: []string{"#4b4ba8", "#7f7fe0", "#c3c8ff"}, Horn: "#fff3a6", Accessory: "moon"},
	{Key: "ijskristal", Name: "IJskristal", Need: 52, Body: "#effcff", Snout: "#d7f6ff", Mane: []string{"#5fd0ff", "#b5f0ff", "#8a9bff"}, Horn: "#d9f7ff", Wings: true},
	{Key: "aurora", Name: "Aurora", Need: 64, Body: "#fdf2ff", Snout: "#f6dcff", Mane: []string{"#00d4a8", "#7b6cff", "#ff6ec7", "#4fc3ff"}, Horn: "#fff", Accessory: "star", Wings: true},
	{Key: "kosmos", Name: "Kosmos", Need: 78, Body: "#2e2a5a", Snout: "#433d7a", Mane: []string{"#ff79c6", "#8be9fd", "#bd93f9", "#f1fa8c"}, Horn: "#f1fa8c", Accessory: "moon", Wings: true},
	{Key: "koningin", Name: "Koningin Goudhoorn", Need: 95, Body: "#fffaf0", Snout: "#fff0d0", Mane: []string{"#ffcc33", "#ff8fc7", "#c08bff", "#ffcc33"}, Horn: "#ffbf00", Accessory: "crown", Wings: true},
	// The superspeciale unicorns: a long way to go, one at a time.
	{Key: "parelmoer", Name: "Parelmoer", Need: 130, Body: "#fffafd", Snout: "#fbe8f3", Mane: []string{"#ffc6e4", "#d9c6ff", "#bfeaff", "#fff0b3"}, Horn: "#f3d7ff", Accessory: "heart", Special: true, Aura: "#ffd1ec", Sparkle: true},
	{Key: "vlinderdans", Name: "Vlinderdans", Need: 170, Body: "#fff6ec", Snout: "#ffe6cc", Mane: []string{"#ff9a3c", "#b06bff", "#ffd23f", "#ff6fa6"}, Horn: "#ffc46b", Accessory: "butterfly", Wings: true, Special: true, Aura: "#ffe0b8"},
	{Key: "winterwonder", Name: "Winterwonder", Need: 215, Body: "#f4fbff", Snout: "#dff2ff", Mane: []string{"#8fd8ff", "#ffffff", "#b7c4ff", "#d6f5ff"}, Horn: "#e3f6ff", Accessory: "snowflake", Wings: true, Special: true, Aura: "#bfe9ff", Sparkle: true},
	{Key: "zeeparel", Name: "Zeeparel", Need: 265, Body: "#e8fffb", Snout: "#ccf7f0", Mane: []string{"#1fc8c8", "#3a8dff", "#7ff0e0", "#9b7bff"}, Horn: "#9ff3ff", Accessory: "bubbles", Special: true, Aura: "#a8f0ea", Rainbow: true},
	{Key: "feniks", Name: "Feniks", Need: 330, Body: "#fff4e6", Snout: "#ffe2c2", Mane: []string{"#ff4d4d", "#ff9f1c", "#ffd60a", "#ff6b35"}, Horn: "#ffb703", Wings: true, Special: true, Aura: "#ffb35c", Sparkle: true, Rainbow: true},
	{Key: "melkweg", Name: "Melkweg", Need: 410, Body: "#1d1b45", Snout: "#2f2b66", Mane: []string{"#ff79c6", "#8be9fd", "#bd93f9", "#50fa7b"}, Horn: "#fff3a6", Accessory: "planet", Wings: true, Special: true, Aura: "#8f7bff", Sparkle: true, Rainbow: true},
	{Key: "regenboogprinses", Name: "Regenboogprinses", Need: 500, Body: "#fffafc", Snout: "#ffeaf3", Mane: []string{"#ff5f7e", "#ffa53b", "#ffe14d", "#5fdc8a", "#4fb4ff", "#a77bff"}, Horn: "#ffd45c", Accessory: "rainbow", Wings: true, Special: true, Aura: "#ffc2e2", Sparkle: true, Rainbow: true},
	{Key: "diamanta", Name: "Diamanta", Need: 625, Body: "#f5f7ff", Snout: "#e6eaff", Mane: []string{"#b9c6ff", "#9fe8ff", "#e8d4ff", "#ffffff"}, Horn: "#c9f1ff", Accessory: "tiara", Wings: true, Special: true, Aura: "#cfe0ff", Sparkle: true, Rainbow: true},
	{Key: "sterrenfee", Name: "Sterrenfee", Need: 800, Body: "#fff8e8", Snout: "#ffefc8", Mane: []string{"#ffcc33", "#ff8fc7", "#7cc8ff", "#c08bff"}, Horn: "#ffd45c", Accessory: "star", Wings: true, Special: true, Aura: "#ffe58a", Sparkle: true, Rainbow: true},
	{Key: "wonderhoorn", Name: "Wonderhoorn", Need: 1000, Body: "#fffdf5", Snout: "#fff3d6", Mane: []string{"#ff5f7e", "#ffa53b", "#ffe14d", "#5fdc8a", "#4fb4ff", "#a77bff", "#ff7de9"}, Horn: "#ffbf00", Accessory: "crown", Wings: true, Special: true, Aura: "#ffd84d", Sparkle: true, Rainbow: true},
}

// UnlockedBy returns the keys of the unicorns that total stars unlock.
func UnlockedBy(stars int) []string {
	var keys []string
	for _, u := range Unicorns {
		if stars >= u.Need {
			keys = append(keys, u.Key)
		}
	}
	return keys
}

// UnicornByKey finds a unicorn; ok is false for an unknown key.
func UnicornByKey(key string) (Unicorn, bool) {
	for _, u := range Unicorns {
		if u.Key == key {
			return u, true
		}
	}
	return Unicorn{}, false
}
