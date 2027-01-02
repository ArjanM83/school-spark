# School Spark: the games, tests and profiles

Moved out of `CLAUDE.md` on 2027-01-02, from the section "What this is".

Today there is one exercise: **keersommen** (multiplication tables 1 to 10)
with a unicorn theme:

- choose which tables to practise (remembered per player). **The tables
  of 6, 7, 8 and 9 stay closed for a child until it passed the Tafeltoets
  groep 4** (`game.TableGates`: the tables a test adds open with the test
  before it; `store.LockedTables`, in the progress as `locked_tables`),
  so a child does not move on while the first tables are not mastered.
  A closed table cannot be chosen, its diplomas are closed and
  `store.StartRound` refuses a round that names it; `tablesOf(player,
  progress)` leaves it out of an older choice. A parent profile is never
  locked out;
- the next sum of a game is picked in two steps (`makePicker` in
  `questions.ts`): first a table, then a sum of that table. A table whose
  sums still need work comes up more often than a mastered one, but only a
  little (`FOCUS`: of two tables the weakest gets 50 to about 70 percent,
  so a mastered table stays in); within a table the tricky and new sums
  come up more often (`WEIGHT` per mastery level);
- three short games: **Regenboogreis** (15 right answers to reach the castle; a
  wrong sum comes back once a little later), **Sterrenjacht** (one minute, as
  many as possible) and **Lastige sommen** (10 sums of the chosen tables,
  `lastigRound` in `questions.ts`). A sum is tricky when it is not yet
  fast and sure, that is not green on the parent's time map: level
  lastig, a mistake among its latest answers, a recent time
  (`recent_ms`, the median of the latest 5 right answers, the time the
  time map shows) above 2.5 s, or never answered right. The tricky sums
  come worst first, each once; with fewer than 10, a sum that stands out
  (level lastig, or above 8 s) comes back, **at most 3 times in all**,
  and the rest is filled with the slowest other sums of the chosen
  tables. **The same sum never comes twice in a row** (`spread`: a copy
  comes back after at least two other sums). A tricky sum of a table that
  is not chosen never comes up. The game is always open: with nothing
  tricky it asks the slowest sums. Before 16-12-2026 the game repeated
  the tricky list until it had 10 sums, so one tricky sum came 10 times;
- the **Doolhof** (mode `doolhof`, `exercises/tafels/doolhof/`): a 3D maze.
  The player's unicorn finds three animals and brings them to the castle;
  every step to a new cell is a gate that opens with a sum of the chosen
  tables. A maze asks 12 to 16 sums at least, a wrong turn or a mistake adds
  a few. It was made to give clearly more sums per minute than the
  stories, so **nothing in it may make the player wait or read**: the next
  sum comes 0.35 s after a right answer while the unicorn still runs.
  - *Rules* (`maze.ts`, no drawing, tested with `npm test`): `makeMaze`
    makes random mazes until the shortest solution (`steiner`: a tree over
    start, animals and castle, because walking back is free) has the length
    of the level; `Walk` is the state. At one useful gate the sum comes at
    once, at a fork the player first chooses (arrows in the place of the
    number pad) and only then sees the sum. A sum that is open stays when the player walks to
    another gate, so it cannot be dodged.
  - *No times* (`game.Timed`): a player looks for the way while a sum is
    on the screen, so the time of an answer means nothing. The answers are
    stored with `ms` 0, "no time", and **count as practice only**: in the
    number of sums, the share right, the minutes and the sums to practise
    before a sneldiploma, but not in the mastery of a sum (`game.Mastery`:
    tafelkaart, time map, dark corners, tricky sums), Toetsklaar or any
    median. So no speed bonus and no superster either. A timed answer is
    stored with at least 1 ms.
  - *A mistake*: a hedge with a bud grows in the passage. It closes only
    when that is a real detour of at most 3 sums. The sum comes back three
    sums later until it is right (at most 3 times; the castle asks what is
    left); then the hedge blooms and opens. Never a game over.
  - *Levels* go up by one per finished maze, without end. The level is in
    the round's settings (`{"level": 7}`), `Progress.Mazes` is the highest
    finished one. The maze is seeded by player and level: a maze that was
    left comes back the same. Each level is the next world of
    `MAZE_WORLDS` (`worlds.ts`: colours, shapes, animals; never reorder),
    after eight they come back with other colours for the animals.
  - *Drawing* (`view.ts`, three.js, a chunk of its own that only this game
    loads; `stage.ts` shares one canvas between the pages). It follows the
    page and is **never waited for**. It can be built from any `Walk`, which
    is how it comes back after iOS took the WebGL context. `flat.ts` is the
    drawing without WebGL. The page fills a phone (`.dh`, 375 x 629 is an
    iPhone XS in Safari) and never scrolls.
  - Stars: 3 with at most 2 mistakes, 2 with at most 5. Scores of mazes
    differ in length, so the game shows animals and not a record;
- three **story worlds**, a card each under the games: the **Heksenbos**
  (mode `heks`, witch stories), the **Elfendorp** (mode `elf`, the elves
  of the Kerstman before Christmas) and the **Eenhoornvallei** (mode
  `eenhoorn`, unicorns and the animals of the wood). A story is a round
  of five chapters. A chapter is a page of the story (a drawing, a few
  short lines, the task) and then 3 or 4 sums of the chosen tables; 16
  right answers finish the story, a wrong sum comes back later as in the
  Regenboogreis, and the stars count as there. The Heksenbos has twenty
  stories, the other two six each. A world is an entry in `WORLDS`
  (`exercises/tafels/heks/stories.ts`): its mode, titles, cover, theme (a
  class next to `hx-page` that sets the `--hx-*` colours in `app.css`),
  sounds and stories. The stories (text, with `{naam}` and `{eenhoorn}`
  for the player and the unicorn), the drawings and the task icons are
  frontend only. Heksenbos (`exercises/tafels/heks/`): `book1.ts`
  (stories 1 to 6), `book2.ts` (7 to 13) and `book3.ts` (14 to 20), the
  drawings `scenes1.tsx`, `scenes2.tsx` and `scenes3.tsx`, built from the
  parts in `Parts.tsx` and `PartsMore.tsx`. Elfendorp
  (`exercises/tafels/elf/`) and Eenhoornvallei
  (`exercises/tafels/eenhoorn/`): each `book.ts`, `scenes.tsx` (scenes
  and task icons) and `Parts.tsx`; they borrow parts from each other and
  from the Heksenbos. `heks/stories.ts` holds the types and the worlds,
  `heks/Scenes.tsx` joins all drawings and icons, `heks/Story.tsx` is a
  page of a story and `heks/Heks.tsx` (`StoryWorldPage`) the list of a
  world. The round logic is `Play.tsx` with a `story`. The server knows
  the story modes (`game.StoryModes`), keeps the story key in the
  round's settings (`{"story": "sterren"}`, checked by `game.StoryKey`)
  and reports per story how often it was finished (`Progress.Stories`,
  over all worlds, so a key is unique over all worlds). A story opens
  when the one before it in its world was played to the end
  (`storyOpen`; a parent may play them all; this lock is in the frontend
  only), so a later story may bring back characters of an earlier one
  (the last story of every world does). Never rename a story key. The
  text never says he or she about the player or the unicorn. In a
  drawing the bottom left corner stays empty: the player's unicorn
  stands there. An element with `hx-twinkle` (or another class that
  animates `transform`) gets its place from a group around it, not from
  its own `transform` attribute;
- points per answer (10, plus a speed bonus, plus a streak bonus), 0 to 3
  stars per finished round, personal records. **Three stars are the full
  score; a perfect round earns a fourth one on top, the superster**
  (`game.Super`, `stars = 4`): three stars (a test or diploma: passed),
  no mistake at all and on average at most 3 seconds per sum
  (`game.SuperMS`, compared in tenths as the result shows it), or 20
  right answers without a mistake in a Sterrenjacht (`game.SuperJacht`).
  The game never shows an empty fourth star: the result, the story
  cards, the diplomas and the scoreboard show three stars, and the
  superster (`SuperStar` in `common.tsx`) only when it was earned. It
  counts as a star for the unicorns. Rounds from before this rule keep
  their stars;
- stars unlock collectible unicorns (the "stal"); the player picks one as
  avatar;
- a scoreboard (stars per player, top 10 per game);
- a **tafelkaart**: all 100 sums in **the same colours as the parent's time
  map** (`shadeOf` in `questions.ts`, by `recent_ms`; `--map-0` to
  `--map-4` in `app.css`; the dark corner is a recent mistake), without the
  times, so child and parent see the same map. Its list "Nog lastig" holds
  only sums of the chosen tables, the same ones as the game Lastige sommen
  (`trickySums`), and says so when there are none. The mastery levels
  (nieuw, lastig, oefenen, goed, super) still steer the picker and the
  parent's lists, but the child no longer sees them;
- **tafeltoetsen** (`toets4`, `toets5`, the last game cards of keersommen): a
  fixed shuffled list of 60 sums made by the server, a time limit per sum
  (2.5 s) and a number of mistakes allowed (default 0). **The time per
  sum of a test or a diploma is fixed in the code** (`game.Toetsen`,
  `game.Diplomas`) and is not a setting; the parent sets the mistakes
  allowed of a test only. The answer is judged as soon as it has enough digits; a sum
  after the limit is wrong (the server checks this too). Passing gives 3
  stars, a diploma and the prize the parent set (title and photo, stored in
  the database);
- **diplomas per table** (`diploma`, `sneldiploma`), the steps towards a
  test: 20 sums of one table (every sum twice, made by the server). The
  `diploma` has no time limit (the answer is given with OK) and allows 1
  mistake; the `sneldiploma` comes after it, with 4.5 s per sum and 2
  mistakes allowed. **These rules are fixed in the code**
  (`game.Diplomas`): a diploma has no settings, to keep the parent page
  simple. A round is one mode with the table in its settings
  (`{"table": 3}`), so results per table are read with `json_extract`.
  **After two sneldiploma attempts in a row that were not passed, a child
  first practises** (`game.Diploma.Tries` and `Practise`,
  `store.practiseLeft`, checked in `store.StartRound`): the sneldiploma of
  that table stays closed until the child gave 10 right answers to sums
  of that table in the games; then it has two attempts again. A stopped
  attempt counts once it has a wrong answer. The stand and the result of
  a failed attempt say how many are left (`practise_left`); the page
  offers a Regenboogreis with that table only
  (`.../spel/reis/<table>`, `practiseRoute`), but a story of the Heksenbos
  with that table counts just as well. Without this a child could try
  again and again while copying the answers shown after each mistake.
  **A child may start a test only with the sneldiploma of every table of
  that test** (`game.Toets.Need`, checked in `store.StartRound`; until
  then the game shows the test with a lock and "2 van de 6
  sneldiploma's"). A parent profile is never locked out, and neither is a
  child that passed the test before. The tables are shown in the order 1 to 10
  (`game.DiplomaPath`); the child picks freely. `ExamRound` in
  `Toets.tsx` plays tests and diplomas alike;
- a **parent profile** (`role = 'ouder'`, with a pin). **The pin is asked
  once per device**: the token stays in `localStorage` (`auth` in
  `lib/api.ts`, one token per pin profile, all sent as `X-Token`, comma
  separated) and the server keeps the sessions in the database
  (`store/sessions.go`, only a hash of the token), so the profile stays
  open on the start page, after closing the app and over a restart. It
  closes when it is locked on that device (the lock button on its home
  page), when its pin is changed (every other device), or after a year
  without use (`store.SessionIdle`). **A profile can also ask every time**
  (`pin_always`, chosen on its page Aanpassen, for a phone that is shared):
  then the token is in memory only and the profile is locked on the start
  page, after a reload, and when the app was out of view for a minute
  (`auth.leave`, `AWAY_MS`). Without the pin the owner of the server can set
  it with `school-spark pin-always <name> on|off` in the container. A parent profile plays every game on
  its own, is left out of the scoreboard, and opens an overview of the
  children: live (what they do and the current sum, from presence pings
  every page change, question and 15 s), insights (per day, per table, per
  sum: amount, accuracy, median time of right answers), tests, and the
  test settings and prizes. The charts switch between per day and per
  week (ISO weeks, `Insights.Weekly`): active minutes (round durations,
  `activeMinutes`), sums stacked per table, and accuracy and speed as a
  line per table (`DayStat.Tables`). The palette holds six tables of the
  child's groep plus a grey rest (`seriesFor` in `Ouder.tsx`), never more
  hues. **Toetsklaar** (`toetsklaar` in `insights.go`) is the progress
  measure on top: the share of the sums of the child's test whose last 3
  answers were right with a median within the test's limit per sum
  (a whole sum) or within 1.6 times that limit (bijna, half a sum),
  tafeldiploma answers left out; per day the stand at the end of the day;
- **superspeciale unicorns** (`Special` in `game.Unicorns`, from 130 to
  1000 stars): their own section in the stal, with a glow (`Aura`),
  twinkling stars (`Sparkle`) and a rainbow horn and wings (`Rainbow`).

**An answer with a digit missing does not count.** A child types 1 and 6 for
4 x 4, the 6 does not come through, and OK would hand in a 1. So when the typed
answer is the beginning of the right one (`missesDigit` in `questions.ts`,
`game.MissingDigit`), OK sends nothing: the answer box shakes, the typed digit
stays and the game says "Er mist nog een cijfer!" (`MissingDigit` in
`common.tsx`; it floats, so the number pad does not move under a finger). In the
Doolhof only the box shakes. The clock of the sum goes on. This holds wherever an
answer is given with OK. With a time limit per sum (sneldiploma, tafeltoets) there
is no OK: a half answer there was too late, and stays a mistake. Any other wrong
answer, also a single digit that is not the first one, is a mistake.
The server has the rule too, for a page that was opened before it: it stores such
an answer in the table `slips`, which no statistic reads. Migration 5
(`store/slips.go`) moved the slips of before there and corrected their finished
rounds (mistakes, streak, points, stars; a test or diploma keeps its result).

Every answer stores its time (`ms`, from showing the sum to the answer; 0 in
a Doolhof: no time, see there).
Speed in the overview is the median time of right answers.
