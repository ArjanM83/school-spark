package game

import (
	"sort"
)

// Attempt is one stored answer, as far as mastery is concerned. MS is 0 for
// an answer without a time (see Timed).
type Attempt struct {
	Item    string
	Correct bool
	MS      int64
	At      string
}

// Levels, from not yet practised to mastered. The frontend colours the
// table map with them.
const (
	LevelNew      = "nieuw"   // never asked
	LevelHard     = "lastig"  // mostly wrong lately
	LevelPractice = "oefenen" // some mistakes lately, or slow
	LevelGood     = "goed"    // right every time lately
	LevelSuper    = "super"   // right every time lately, and fast
)

// recentWindow is how many of the latest answers of an item decide its level.
const recentWindow = 5

// Cell is the mastery of one item.
type Cell struct {
	Item     string `json:"item"`
	Attempts int    `json:"attempts"`
	Correct  int    `json:"correct"`
	// Recent holds the latest answers, newest first (true is right).
	Recent []bool `json:"recent"`
	// AvgMS is the average time of the recent right answers (0 if none).
	AvgMS int64 `json:"avg_ms"`
	// RecentMS is the median time of the latest (up to 5) right answers,
	// the time the parent's time map shows (0 if never right).
	RecentMS int64  `json:"recent_ms"`
	Level    string `json:"level"`
	Last     string `json:"last,omitempty"`
}

// Mastery builds a cell per item from attempts in the order they were
// given (oldest first). An answer without a time (a maze) does not count,
// right or wrong: the maps show nothing of it.
func Mastery(attempts []Attempt) map[string]*Cell {
	cells := map[string]*Cell{}
	ms := map[string][]int64{}    // recent right answer times, newest first
	right := map[string][]int64{} // the latest right answer times, newest first
	for i := len(attempts) - 1; i >= 0; i-- {
		at := attempts[i]
		if at.MS <= 0 {
			continue
		}
		c := cells[at.Item]
		if c == nil {
			c = &Cell{Item: at.Item, Last: at.At}
			cells[at.Item] = c
		}
		c.Attempts++
		if at.Correct {
			c.Correct++
		}
		if at.Correct && len(right[at.Item]) < recentWindow {
			right[at.Item] = append(right[at.Item], at.MS)
		}
		if len(c.Recent) < recentWindow {
			c.Recent = append(c.Recent, at.Correct)
			if at.Correct {
				ms[at.Item] = append(ms[at.Item], at.MS)
			}
		}
	}
	for item, c := range cells {
		if times := ms[item]; len(times) > 0 {
			var sum int64
			for _, t := range times {
				sum += t
			}
			c.AvgMS = sum / int64(len(times))
		}
		c.RecentMS = Median(right[item])
		c.Level = level(c)
	}
	return cells
}

// Median is the median of a list of times (the mean of the middle two for
// an even count), 0 for none.
func Median(v []int64) int64 {
	if len(v) == 0 {
		return 0
	}
	s := append([]int64(nil), v...)
	sort.Slice(s, func(i, j int) bool { return s[i] < s[j] })
	n := len(s)
	if n%2 == 1 {
		return s[n/2]
	}
	return (s[n/2-1] + s[n/2]) / 2
}

func level(c *Cell) string {
	if c.Attempts == 0 {
		return LevelNew
	}
	right := 0
	for _, r := range c.Recent {
		if r {
			right++
		}
	}
	share := float64(right) / float64(len(c.Recent))
	switch {
	case share < 0.6:
		return LevelHard
	case share < 1 || c.AvgMS > 6000:
		return LevelPractice
	case len(c.Recent) >= 3 && c.AvgMS <= 3500:
		return LevelSuper
	}
	return LevelGood
}

var levelRank = map[string]int{LevelHard: 0, LevelPractice: 1, LevelNew: 2, LevelGood: 3, LevelSuper: 4}

// Tricky returns the items that still need work (lastig first, then
// oefenen), worst first: lowest share right lately, then slowest.
func Tricky(cells map[string]*Cell) []*Cell {
	var out []*Cell
	for _, c := range cells {
		if c.Level == LevelHard || c.Level == LevelPractice {
			out = append(out, c)
		}
	}
	sort.Slice(out, func(i, j int) bool {
		a, b := out[i], out[j]
		if levelRank[a.Level] != levelRank[b.Level] {
			return levelRank[a.Level] < levelRank[b.Level]
		}
		ra, rb := share(a), share(b)
		if ra != rb {
			return ra < rb
		}
		if a.AvgMS != b.AvgMS {
			return a.AvgMS > b.AvgMS
		}
		return a.Item < b.Item
	})
	return out
}

func share(c *Cell) float64 {
	if len(c.Recent) == 0 {
		return 0
	}
	n := 0
	for _, r := range c.Recent {
		if r {
			n++
		}
	}
	return float64(n) / float64(len(c.Recent))
}
