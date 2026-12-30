package store

import (
	"sort"
	"strconv"
	"time"

	"github.com/ArjanM83/school-spark/internal/app"
	"github.com/ArjanM83/school-spark/internal/game"
)

// Stat summarises a set of answers. MedianMS is the median time of the
// right answers: wrong answers and timeouts say little about speed. Timed
// is how many right answers have a time: those of a maze have none
// (game.Timed) and are left out of the median.
type Stat struct {
	Answers  int     `json:"answers"`
	Correct  int     `json:"correct"`
	Accuracy float64 `json:"accuracy"` // 0..1
	MedianMS int64   `json:"median_ms"`
	Timed    int     `json:"timed"`
}

// DayStat is one practice day, or (in Weekly) one week: Day is then the
// Monday and Week the ISO week number. Tables splits the answers per times
// table, so a day of table 1 and a day of table 3 can be told apart.
type DayStat struct {
	Day  string `json:"day"`
	Week int    `json:"week,omitempty"`
	Stat
	Days    int     `json:"days,omitempty"` // practice days in the week
	Rounds  int     `json:"rounds"`
	Minutes float64 `json:"minutes"` // time in the rounds, see activeMinutes
	// Between is the time in the app between the rounds (result, diploma,
	// choosing the next game, the stal), see appMinutes.
	Between float64     `json:"between"`
	Tables  []TablePart `json:"tables"`
	// Ready and Near are how many sums of the child's test were toetsklaar
	// and bijna at the end of the day (of the week), see Toetsklaar.
	Ready int `json:"ready"`
	Near  int `json:"near"`
}

// TablePart is the share of one times table in a day or a week.
type TablePart struct {
	Table int `json:"table"`
	Stat
}

// earlyLate is how many answers Early and Late of a table look at: its
// first and its last 20, or the two halves while it has fewer than 40.
const earlyLate = 20

// TableStat is one times table; Early and Late are its first and its
// latest answers with a time (earlyLate each), to see whether it gets
// better.
type TableStat struct {
	Table int `json:"table"`
	Stat
	Early  Stat           `json:"early"`
	Late   Stat           `json:"late"`
	Levels map[string]int `json:"levels"`
}

// ItemStat is one sum.
type ItemStat struct {
	Item string `json:"item"`
	Stat
	Level  string `json:"level"`
	Recent []bool `json:"recent"`
	// RecentMS is the median time of the latest (up to 5) right answers.
	RecentMS int64 `json:"recent_ms"`
}

// Insights is the parent's view of how a child is doing.
type Insights struct {
	Player   Player      `json:"player"`
	Exercise string      `json:"exercise"`
	Total    Stat        `json:"total"`
	Days     int         `json:"days"`
	Rounds   int         `json:"rounds"`
	Minutes  float64     `json:"minutes"` // in the rounds
	Between  float64     `json:"between"` // in the app between the rounds
	First    string      `json:"first"`
	Last     string      `json:"last"`
	Last7    Stat        `json:"last7"`
	Prev7    Stat        `json:"prev7"`
	Daily    []DayStat   `json:"daily"`
	Weekly   []DayStat   `json:"weekly"`
	Klaar    Toetsklaar  `json:"toetsklaar"`
	Tables   []TableStat `json:"tables"`
	Items    []ItemStat  `json:"items"`
	Slow     []ItemStat  `json:"slow"`
	Missed   []ItemStat  `json:"missed"`
	Toetsen  []Round     `json:"toetsen"` // tests and diplomas, newest first
	Recent   []Round     `json:"recent_rounds"`
}

// Toetsklaar measures how far a child is from its test, in a way that
// does not depend on which tables it practised that day: of every sum of
// the test, are the last readyWindow answers right, with a median time
// within the test's limit per sum? Each sum counts once, so an easy sum and
// a hard one weigh the same, and a day with one table leaves the others as
// they were. Answers in the tafeldiploma do not count: there the answer is
// confirmed with OK, which is slower by itself. Nor do those of a maze,
// which have no time. A sum that is right with a
// median within nearFactor times the limit is bijna; the score counts it as
// half a sum.
type Toetsklaar struct {
	Toets   string `json:"toets"`
	Title   string `json:"title"`
	Total   int    `json:"total"` // sums of the test
	LimitMS int    `json:"limit_ms"`
	NearMS  int    `json:"near_ms"`
	Ready   int    `json:"ready"` // now
	Near    int    `json:"near"`  // now
}

const (
	readyWindow = 3
	nearFactor  = 1.6 // 2.5 s gives 4 s
)

type row struct {
	round   int64
	item    string
	correct bool
	ms      int64
	at      string
}

func stat(rows []row) Stat {
	s := Stat{Answers: len(rows)}
	var ms []int64
	for _, r := range rows {
		if r.correct {
			s.Correct++
			if r.ms > 0 {
				ms = append(ms, r.ms)
			}
		}
	}
	s.Timed = len(ms)
	if s.Answers > 0 {
		s.Accuracy = float64(s.Correct) / float64(s.Answers)
	}
	s.MedianMS = median(ms)
	return s
}

func median(v []int64) int64 { return game.Median(v) }

// Insights builds the parent's view for a player and exercise.
func (s *Store) Insights(playerID int64, exercise string) (Insights, error) {
	p, err := s.GetPlayer(playerID)
	if err != nil {
		return Insights{}, err
	}
	out := Insights{Player: p, Exercise: exercise, Daily: []DayStat{}, Weekly: []DayStat{}, Tables: []TableStat{}, Items: []ItemStat{},
		Slow: []ItemStat{}, Missed: []ItemStat{}}
	q, err := s.db.Query(`SELECT round_id, item, correct, ms, at FROM answers WHERE player_id = ? AND exercise = ? ORDER BY id`, playerID, exercise)
	if err != nil {
		return out, err
	}
	var all []row
	for q.Next() {
		var r row
		if err := q.Scan(&r.round, &r.item, &r.correct, &r.ms, &r.at); err != nil {
			q.Close()
			return out, err
		}
		all = append(all, r)
	}
	q.Close()

	out.Total = stat(all)
	if len(all) > 0 {
		out.First, out.Last = all[0].at, all[len(all)-1].at
	}
	t := app.Now()
	d7 := time.Date(t.Year(), t.Month(), t.Day(), 0, 0, 0, 0, t.Location()).AddDate(0, 0, -6).Format("2006-01-02")
	d14 := time.Date(t.Year(), t.Month(), t.Day(), 0, 0, 0, 0, t.Location()).AddDate(0, 0, -13).Format("2006-01-02")
	var last7, prev7 []row
	byDay := map[string][]row{}
	byTable := map[int][]row{}
	byItem := map[string][]row{}
	rounds := map[int64]bool{}
	var dayOrder []string
	for _, r := range all {
		day := r.at[:10]
		if _, ok := byDay[day]; !ok {
			dayOrder = append(dayOrder, day)
		}
		byDay[day] = append(byDay[day], r)
		if day >= d7 {
			last7 = append(last7, r)
		} else if day >= d14 {
			prev7 = append(prev7, r)
		}
		if _, tb, err := game.ParseTafel(r.item); err == nil {
			byTable[tb] = append(byTable[tb], r)
		}
		byItem[r.item] = append(byItem[r.item], r)
		rounds[r.round] = true
	}
	out.Last7, out.Prev7 = stat(last7), stat(prev7)
	out.Days = len(dayOrder)
	active, err := s.activeMinutes(playerID, exercise, all)
	if err != nil {
		return out, err
	}
	out.Minutes = 0
	for _, m := range active {
		out.Minutes += m
	}
	app, err := s.appMinutes(playerID, exercise, all)
	if err != nil {
		return out, err
	}
	ready, near, err := s.toetsklaar(p, exercise, all, &out.Klaar)
	if err != nil {
		return out, err
	}
	weekRows := map[string][]row{}
	weekBetween := map[string]float64{}
	var weekOrder []string
	for _, day := range dayOrder {
		rs := byDay[day]
		ds := period(day, rs, active)
		ds.Between = max(0, app[day]-ds.Minutes)
		ds.Ready, ds.Near = ready[day], near[day]
		out.Between += ds.Between
		out.Daily = append(out.Daily, ds)
		wk := monday(day)
		if _, ok := weekRows[wk]; !ok {
			weekOrder = append(weekOrder, wk)
		}
		weekRows[wk] = append(weekRows[wk], rs...)
		weekBetween[wk] += ds.Between
	}
	for _, wk := range weekOrder {
		ws := period(wk, weekRows[wk], active)
		ws.Between = weekBetween[wk]
		for _, ds := range out.Daily {
			if monday(ds.Day) == wk {
				ws.Ready, ws.Near = ds.Ready, ds.Near // ends as the last practice day of the week
			}
		}
		d, _ := time.Parse("2006-01-02", wk)
		_, ws.Week = d.ISOWeek()
		days := map[string]bool{}
		for _, r := range weekRows[wk] {
			days[r.at[:10]] = true
		}
		ws.Days = len(days)
		out.Weekly = append(out.Weekly, ws)
	}

	attempts := make([]game.Attempt, len(all))
	for i, r := range all {
		attempts[i] = game.Attempt{Item: r.item, Correct: r.correct, MS: r.ms, At: r.at}
	}
	cells := game.Mastery(attempts)
	for tb := 1; tb <= 10; tb++ {
		rs := byTable[tb]
		if len(rs) == 0 {
			continue
		}
		ts := TableStat{Table: tb, Stat: stat(rs), Levels: map[string]int{}}
		var timed []row
		for _, r := range rs {
			if r.ms > 0 {
				timed = append(timed, r)
			}
		}
		if len(timed) >= 6 {
			n := min(earlyLate, len(timed)/2)
			ts.Early, ts.Late = stat(timed[:n]), stat(timed[len(timed)-n:])
		}
		for a := 1; a <= 10; a++ {
			if c, ok := cells[itemKey(a, tb)]; ok {
				ts.Levels[c.Level]++
			} else {
				ts.Levels[game.LevelNew]++
			}
		}
		out.Tables = append(out.Tables, ts)
	}
	for item, rs := range byItem {
		is := ItemStat{Item: item, Stat: stat(rs), Level: game.LevelNew}
		if c, ok := cells[item]; ok {
			is.Level, is.Recent, is.RecentMS = c.Level, c.Recent, c.RecentMS
		}
		out.Items = append(out.Items, is)
	}
	sort.Slice(out.Items, func(i, j int) bool { return out.Items[i].Item < out.Items[j].Item })
	for _, is := range out.Items {
		if is.RecentMS > 0 && is.Correct >= 2 {
			out.Slow = append(out.Slow, is)
		}
		if is.Answers > is.Correct {
			out.Missed = append(out.Missed, is)
		}
	}
	sort.Slice(out.Slow, func(i, j int) bool { return out.Slow[i].RecentMS > out.Slow[j].RecentMS })
	sort.Slice(out.Missed, func(i, j int) bool {
		a, b := out.Missed[i], out.Missed[j]
		if a.Accuracy != b.Accuracy {
			return a.Accuracy < b.Accuracy
		}
		return a.Answers-a.Correct > b.Answers-b.Correct
	})
	out.Slow = out.Slow[:min(10, len(out.Slow))]
	out.Missed = out.Missed[:min(10, len(out.Missed))]

	if out.Recent, err = s.Rounds(playerID, exercise, "", "", 30); err != nil {
		return out, err
	}
	out.Rounds = len(rounds)
	out.Toetsen = []Round{}
	for _, k := range append(append([]string{}, game.ToetsKeys...), game.DiplomaKeys...) {
		rs, err := s.Rounds(playerID, exercise, k, "", 100)
		if err != nil {
			return out, err
		}
		out.Toetsen = append(out.Toetsen, rs...)
	}
	sort.Slice(out.Toetsen, func(i, j int) bool { return out.Toetsen[i].ID > out.Toetsen[j].ID })
	return out, nil
}

func itemKey(a, t int) string { return strconv.Itoa(a) + "x" + strconv.Itoa(t) }

// period sums the answers of a day or a week, with the share per table.
// A round counts towards the day of its first answer.
func period(day string, rs []row, active map[int64]float64) DayStat {
	ds := DayStat{Day: day, Stat: stat(rs), Tables: []TablePart{}}
	seen := map[int64]bool{}
	byTable := map[int][]row{}
	for _, r := range rs {
		if !seen[r.round] {
			seen[r.round] = true
			ds.Minutes += active[r.round]
		}
		if _, tb, err := game.ParseTafel(r.item); err == nil {
			byTable[tb] = append(byTable[tb], r)
		}
	}
	ds.Rounds = len(seen)
	for tb := 1; tb <= 10; tb++ {
		if len(byTable[tb]) > 0 {
			ds.Tables = append(ds.Tables, TablePart{Table: tb, Stat: stat(byTable[tb])})
		}
	}
	return ds
}

// activeMinutes is the time a player was busy per round: the duration of
// a finished round (sums, feedback and all), or for a round that was left
// halfway the time spent answering. A pause longer than two minutes on one
// sum (walked away) counts as two minutes. The answers of a maze have no
// time; there the moments of the answers tell how long the player was busy.
func (s *Store) activeMinutes(playerID int64, exercise string, all []row) (map[int64]float64, error) {
	const capMS = 2 * 60 * 1000
	answering := map[int64]int64{}
	excess := map[int64]int64{}
	moments := map[int64][]string{} // of the answers without a time
	for _, r := range all {
		if r.ms <= 0 {
			moments[r.round] = append(moments[r.round], r.at)
		}
		answering[r.round] += min(r.ms, capMS)
		excess[r.round] += max(0, r.ms-capMS)
	}
	q, err := s.db.Query(`SELECT id, duration_ms, started, COALESCE(finished, '') FROM rounds WHERE player_id = ? AND exercise = ?`, playerID, exercise)
	if err != nil {
		return nil, err
	}
	defer q.Close()
	dur := map[int64]int64{}
	for q.Next() {
		var id, ms int64
		var started, finished string
		if err := q.Scan(&id, &ms, &started, &finished); err != nil {
			return nil, err
		}
		if at, ok := moments[id]; ok {
			answering[id] = busyMS(append(append([]string{started}, at...), finished), capMS)
		} else if finished != "" {
			dur[id] = ms
		}
	}
	out := map[int64]float64{}
	for id, ms := range answering {
		if d, ok := dur[id]; ok && d-excess[id] > ms {
			ms = d - excess[id]
		}
		out[id] = float64(ms) / 60000
	}
	return out, q.Err()
}

// busyMS adds up the time between the moments, each gap at most capMS. A
// moment that is empty (a round that was not finished) does not count.
func busyMS(moments []string, capMS int64) int64 {
	var sum int64
	var last time.Time
	for _, m := range moments {
		t, err := time.ParseInLocation(app.TimeFormat, m, app.Location())
		if err != nil {
			continue
		}
		if !last.IsZero() {
			sum += min(max(0, t.Sub(last).Milliseconds()), capMS)
		}
		last = t
	}
	return sum
}

// monday is the Monday of the week of a day (YYYY-MM-DD).
func monday(day string) string {
	d, err := time.Parse("2006-01-02", day)
	if err != nil {
		return day
	}
	return d.AddDate(0, 0, -((int(d.Weekday()) + 6) % 7)).Format("2006-01-02")
}

// appPause: a quiet spell longer than this means the player stopped.
const appPause = 5 * time.Minute

// appMinutes is the time per day a player was in the app: from moment to
// moment of activity (a round started or finished, an answer), leaving
// out pauses longer than appPause.
func (s *Store) appMinutes(playerID int64, exercise string, all []row) (map[string]float64, error) {
	var ts []time.Time
	add := func(v string) {
		if t, err := time.ParseInLocation("2006-01-02 15:04:05", v, time.Local); err == nil {
			ts = append(ts, t)
		}
	}
	for _, r := range all {
		add(r.at)
	}
	q, err := s.db.Query(`SELECT started, COALESCE(finished, '') FROM rounds WHERE player_id = ? AND exercise = ?`, playerID, exercise)
	if err != nil {
		return nil, err
	}
	defer q.Close()
	for q.Next() {
		var a, b string
		if err := q.Scan(&a, &b); err != nil {
			return nil, err
		}
		add(a)
		add(b)
	}
	sort.Slice(ts, func(i, j int) bool { return ts[i].Before(ts[j]) })
	out := map[string]float64{}
	for i := 1; i < len(ts); i++ {
		gap := ts[i].Sub(ts[i-1])
		if day := ts[i].Format("2006-01-02"); day == ts[i-1].Format("2006-01-02") && gap <= appPause {
			out[day] += gap.Minutes()
		}
	}
	return out, q.Err()
}

// toetsklaar fills k for the test of the player's groep and returns the
// number of ready and of near sums at the end of every practice day.
func (s *Store) toetsklaar(p Player, exercise string, all []row, k *Toetsklaar) (ready, near map[string]int, err error) {
	key := game.ToetsKeys[len(game.ToetsKeys)-1]
	for _, tk := range game.ToetsKeys {
		if game.Toetsen[tk].Groep >= p.Groep {
			key = tk
			break
		}
	}
	t, err := s.Toets(key)
	if err != nil {
		return nil, nil, err
	}
	sums := map[string]bool{}
	for _, tb := range t.Need() {
		for a := 1; a <= 10; a++ {
			sums[itemKey(a, tb)] = true
		}
	}
	nearMS := int64(float64(t.LimitMS) * nearFactor)
	*k = Toetsklaar{Toets: key, Title: t.Title, Total: len(sums), LimitMS: t.LimitMS, NearMS: int(nearMS)}

	q, err := s.db.Query(`SELECT id, mode FROM rounds WHERE player_id = ? AND exercise = ?`, p.ID, exercise)
	if err != nil {
		return nil, nil, err
	}
	modes := map[int64]string{}
	for q.Next() {
		var id int64
		var m string
		if err := q.Scan(&id, &m); err != nil {
			q.Close()
			return nil, nil, err
		}
		modes[id] = m
	}
	q.Close()

	last := map[string][]row{} // the latest answers per sum
	// state: 2 ready, 1 near, 0 neither.
	state := func(item string) int {
		rs := last[item]
		if len(rs) < readyWindow {
			return 0
		}
		var ms []int64
		for _, r := range rs {
			if !r.correct {
				return 0
			}
			ms = append(ms, r.ms)
		}
		switch m := median(ms); {
		case m <= int64(t.LimitMS):
			return 2
		case m <= nearMS:
			return 1
		}
		return 0
	}
	count := func() (r, n int) {
		for item := range sums {
			switch state(item) {
			case 2:
				r++
			case 1:
				n++
			}
		}
		return r, n
	}
	ready, near = map[string]int{}, map[string]int{}
	for i, r := range all {
		if sums[r.item] && r.ms > 0 && modes[r.round] != "diploma" {
			last[r.item] = append(last[r.item], r)
			if len(last[r.item]) > readyWindow {
				last[r.item] = last[r.item][1:]
			}
		}
		if day := r.at[:10]; i == len(all)-1 || all[i+1].at[:10] != day {
			ready[day], near[day] = count()
		}
	}
	k.Ready, k.Near = count()
	return ready, near, nil
}
