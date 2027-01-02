# School Spark

Guidance for Claude Code when working in this repo.

## What this is

Practice games for primary school children, played in the browser on the
home network. A player has a name and a school year (groep, 1 to 8). After
choosing a player you choose a subject (rekenen, taal) and an exercise for
that groep. The app is built to grow: more exercises, subjects and groepen
are added over time.

Today there is one exercise: multiplication tables 1 to 10 (keersommen) with a
unicorn theme. It has three short games, the Doolhof (a 3D maze), three story worlds
(Heksenbos, Elfendorp, Eenhoornvallei), diplomas per table, tests (tafeltoetsen),
collectible unicorns, a scoreboard and a parent profile. How each of them works,
with its rules and its files, is in **[docs/games.md](docs/games.md)**. **Read it
before changing a game, a test, a story or the parent page.** What always holds:

- Stored keys never change: never rename a story key, never reorder `MAZE_WORLDS`.
- The rules of tests and diplomas (time per sum, mistakes of a diploma, which tables
  open when) are fixed in `internal/game`, on purpose without settings. The parent
  only sets the mistakes allowed of a test and the prize.
- What is locked for a child is refused by the server too (`store.StartRound`), except
  the order of the stories. A parent profile is never locked out of a test or table.
- The same sum never comes twice in a row, and only sums of the chosen tables come up.
- Answers in the Doolhof have no time (`ms` 0): they count as practice only, never for
  mastery or a median.
- A right answer with a digit missing ("1" for 4 x 4, `game.MissingDigit`) is a slip of the
  keys: it counts neither as right nor as wrong, and OK asks for the digit. Not with a time
  limit per sum: there it was too late, and wrong.
- In the Doolhof nothing may make the player wait or read.
- The text of a story never says he or she about the player or the unicorn.
- Child and parent see the same colours on the map of sums (`shadeOf`).

Personal details (who plays, results, why) do not belong in this repo. They
are in the private knowledge repo; this repo holds code and technical
explanation only. Test data in this repo is made up.

## Stack and layout

Single binary, single port (**2062**): React GUI, JSON API (`/api/...`) and a
read-only MCP server (`/mcp`). No login: like AM Remote Control
the app is only reachable on the home network.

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
