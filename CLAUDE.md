# School Spark

Guidance for Claude Code when working in this repo.

## What this is

Practice games for primary school children, played in the browser on the
home network. A player has a name and a school year (groep, 1 to 8). After
choosing a player you choose a subject (rekenen, taal) and an exercise for
that groep. The app is built to grow: more exercises, subjects and groepen
are added over time.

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
  without use (`store.SessionIdle`). A parent profile plays every game on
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

Every answer stores its time (`ms`, from showing the sum to the answer; 0 in
a Doolhof: no time, see there).
Speed in the overview is the median time of right answers.

Personal details (who plays, results, why) do not belong in this repo. They
are in the private knowledge repo; this repo holds code and technical
explanation only. Test data in this repo is made up.

## Stack and layout

Single binary, single port (**2062**): React GUI, JSON API (`/api/...`) and a
read-only MCP server (`/mcp`). No login: like AM Dashboards and AM Remote
Control the app is only reachable on the home network.

- **Backend:** Go standard library `net/http` (1.22 routing patterns), SQLite
  via `modernc.org/sqlite` (pure Go, no cgo), the official MCP Go SDK
  (Streamable HTTP, stateless, JSON responses).
- **Frontend:** React 19 + TypeScript + Vite, plain CSS (one stylesheet,
  `src/styles/app.css`), font Fredoka (`@fontsource-variable/fredoka`), no UI
  library; three.js for the Doolhof only. Sounds are made with the Web Audio API (`lib/sound.ts`), confetti
  on a canvas (`lib/confetti.ts`); there are no media files. Icons are SVG
  (`components/Icons.tsx`), not emoji, so they look the same everywhere.
- The built frontend (`frontend/dist`) is embedded with `go:embed` (`embed.go`).

```
cmd/school-spark/     main: the HTTP server and the backup operator
embed.go                embeds frontend/dist
internal/app/           port, data dir, time zone, version
internal/logging/       logs/School Spark.log, line format of the other AM apps
internal/game/          exercises and answer checking, points, stars, unicorns, mastery
internal/store/         SQLite: players, rounds, answers, unicorns; progress and totals
internal/backup/        daily backup zip in Google Drive, refreshed after every round
internal/gdrive/        Drive v3 REST client (service account, one folder)
internal/api/           the JSON API, the frontend handler, gzip
internal/mcpserver/     read-only MCP tools: list_players, get_progress, get_scoreboard
frontend/src/
  App.tsx               hash routes
  exercises/registry.ts the curriculum: subjects, exercises per groep, default tables
  exercises/tafels/     Setup (tables + game + the road to the tests), Play (a round + result),
                        heks/ (the story worlds, the stories of the Heksenbos and their drawings),
                        doolhof/ (the maze: rules, 3D view, worlds),
                        elf/ and eenhoorn/ (the stories and drawings of the other two worlds),
                        Toets (tests, ExamRound), Diploma (diplomas per table), Kaart, questions
  pages/                Players (start + form), PlayerHome (subjects, exercises),
                        Scoreboard, Stable
  components/           Unicorn (SVG head drawn from catalogue colours), common, Icons
  lib/                  api, router, sound, confetti
```

## Going from page to page: no empty page in between

`Pages` in `App.tsx` draws a new route out of sight first (`Layer`,
`display: none`), next to the page in view, and swaps the two when the new
page has its data. So a tap never shows an empty sky between two pages,
and a page is drawn once, complete. What to keep in mind:

- A page that waits for data says so: draw `<Loading />`, or call
  `useWaiting(!ready)` when it draws nothing (`common.tsx`). A page that
  does neither is shown at once, half filled. Wait for all its requests
  together (`Promise.allSettled`) rather than drawing in steps.
- After `HOLD_MS` (half a second) the new page takes over anyway, with the
  loading sign in view at once (class `late`). The sign is otherwise
  invisible for its first half second.
- Every route is its own page instance: state does not carry over from one
  route to the next. The player does, through `knownPlayer` and `remember`
  in `api.ts` (filled by the start page; `PlayerRoutes` asks the server
  only for a player it does not know). Change a player with `onPlayer` or
  an `api` call, so the next page sees it.
- Within a page, keep what is in view until the new data is there (as
  "Nog een keer" does in `Play.tsx`); do not set data to null first.
- A page is drawn at once, all of it: no cards that come in one after
  another (no `pop-in` with an `animationDelay` on the cards of a menu
  page; that looked like flashing). `pop-in` is only for something that is
  won or revealed: a diploma, a prize. The lines of a story still
  come in one by one, as the story is told.
- **Change the route with `go()` only** (`lib/router.ts`), never with
  `location.hash = ...` or a link to `#/...`. `go()` uses
  `history.pushState`. Setting the hash is a navigation for the browser,
  and an iPhone with the app on its home screen (plain http) answered
  every such navigation by loading the whole page again about 70 ms
  later: the new page, an empty page, the new page once more, on every
  tap, and a pin profile asking for its pin at every step. Desktop
  browsers and WebKit on Linux do not show this; it was found by letting
  the phone report its page loads to the server's log.
- Scrolling to the top happens at the swap (`Pages`), not on the hash
  change. An input with `autoFocus` also needs `data-autofocus`: it could
  not take the cursor while out of sight.

## Adding an exercise

1. `internal/game/game.go`: add an entry to `Exercises` with a `Check`
   function for its item keys (tables use `"AxT"`: A times the table of T).
2. `frontend/src/exercises/registry.ts`: add (or switch on) the exercise
   with its subject and groepen.
3. Add a folder under `frontend/src/exercises/<key>/` with its pages and a
   route in `App.tsx`. Rounds, answers, points, stars, unicorns, the
   scoreboard and mastery work per exercise key without changes; the
   modes (`reis`, `jacht`, `lastig` and the story modes) are generic too.

## Data and API

The data dir, the two ways to run, the backups and the endpoints are described
in **[docs/data-and-api.md](docs/data-and-api.md)**. Read it before changing
the storage, the backup or an endpoint. What to keep in mind:

- The data dir (`AM_DATA_DIR`) holds `Database/AM_DB.db`, `logs/` and the
  settings. Backups go to one target: Google Drive when
  `settings/backup.json` is there, otherwise a local folder.
- The server checks and scores every answer; the browser never decides whether
  an answer is right.

## Local development

Go is not on the PATH of the dev container: `export PATH=$PATH:/usr/local/go/bin`.
`/tmp` is mounted noexec, so build the binary inside the repo folder.

```bash
cd frontend && npm ci && npm run build && cd ..
(cd frontend && npm test)
go vet ./... && go test ./... && go build -o school-spark ./cmd/school-spark
AM_DATA_DIR=/tmp/abtest AM_PORT=2162 ./school-spark     # http://localhost:2162
# frontend hot reload: Go server on 2062 and `npm run dev` (Vite proxies /api)
```

Screenshots with the Playwright of the container:
`require('/usr/lib/node_modules/@playwright/mcp/node_modules/playwright')`
with `executablePath: '/usr/bin/google-chrome'`. WebGL needs
`--use-angle=swiftshader --enable-unsafe-swiftshader` (slow: good for
pictures, not for speed). Headless Chrome there has no
emoji font, another reason to keep icons in SVG.

## Deploy

The app runs on a Docker host from a git clone of this repo. Host-specific
settings (port, time zone, backup folder, the command that runs docker and
which compose file) are in `.env` next to `docker-compose.yml`, not in git;
`.env.example` lists them.

```bash
ssh <user>@<host> <path-to-clone>/deploy.sh
```

The script pulls `main`, builds, recreates the container and waits until
it is healthy. With the volume the data simply stays. With the
container-only variant, and when switching between the two, it carries
`/data` from the old container to the new one (tar streams through a parked
`school-spark-carry` container, and a helper container with
`--volumes-from` where a volume is involved, because `docker cp` writes
under a volume of a container that has not run). If something fails the
carry container stays with the data; the script refuses to run while it
exists. All five transitions (fresh, to volume, volume again, back, again)
were tested on a Synology NAS on 2026-12-06. Never run `docker compose up
-d` after a build with the container-only variant, that gives an empty
container.

Check: `curl -s http://<host>:<port>/api/session` shows the new `version`.
Logs: `docker logs --tail 50 school-spark`.

**This repo is public.** The owner's host, SSH user, docker command, port
registration and the Drive folder are not in it; they are in the owner's
private notes (Prive repo, `IT/Eigen bouwsels/School Spark/Techniek en
uitrol.md`). Never add host names, IP addresses, folder IDs, names of
players or other personal details to this repo, its commit messages or its
tests.

## Git workflow

Commit and push directly to `main`; no feature branches, no pull requests.
Commit as `ArjanM83 <7382294+ArjanM83@users.noreply.github.com>`.
