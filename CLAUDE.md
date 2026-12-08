# AM Basisschool

Guidance for Claude Code when working in this repo.

## What this is

Practice games for primary school children, played in the browser on the
home network. A player has a name and a school year (groep, 1 to 8). After
choosing a player you choose a subject (rekenen, taal) and an exercise for
that groep. The app is built to grow: more exercises, subjects and groepen
are added over time.

Today there is one exercise: **keersommen** (multiplication tables 1 to 10)
with a unicorn theme:

- choose which tables to practise (remembered per player);
- three games: **Regenboogreis** (15 right answers to reach the castle; a
  wrong sum comes back once a little later), **Sterrenjacht** (one minute, as
  many as possible) and **Lastige sommen** (10 sums from the player's tricky
  list);
- points per answer (10, plus a speed bonus, plus a streak bonus), 0 to 3
  stars per finished round, personal records;
- stars unlock collectible unicorns (the "stal"); the player picks one as
  avatar;
- a scoreboard (stars per player, top 10 per game);
- a **tafelkaart**: all 100 sums coloured by mastery (nieuw, lastig,
  oefenen, goed, super), and the list of tricky sums;
- **tafeltoetsen** (`toets4`, `toets5`, the last game cards of keersommen): a
  fixed shuffled list of 60 sums made by the server, a time limit per sum
  and a number of mistakes allowed (defaults 2.5 s and 0, changed by the
  parent). The answer is judged as soon as it has enough digits; a sum
  after the limit is wrong (the server checks this too). Passing gives 3
  stars, a diploma and the prize the parent set (title and photo, stored in
  the database);
- **diplomas per table** (`diploma`, `sneldiploma`), the steps towards a
  test: 20 sums of one table (every sum twice, made by the server). The
  `diploma` has no time limit (the answer is given with OK) and allows 1
  mistake; the `sneldiploma` comes after it, with 6 s per sum and 2
  mistakes allowed (defaults; the parent changes them, limit 0 means no
  clock). A round is one mode with the table in its settings
  (`{"table": 3}`), so results per table are read with `json_extract`.
  **A child may start a test only with the sneldiploma of every table of
  that test** (`game.Toets.Need`, checked in `store.StartRound`; until
  then the game shows the test with a lock and "2 van de 6
  sneldiploma's"). A parent profile is never locked out, and neither is a
  child that passed the test before. The tables are shown easy to hard
  (`game.DiplomaPath`); the child picks freely. `ExamRound` in
  `Toets.tsx` plays tests and diplomas alike;
- a **parent profile** (`role = 'ouder'`, with a pin): plays every game on
  its own, is left out of the scoreboard, and opens an overview of the
  children: live (what they do and the current sum, from presence pings
  every page change, question and 15 s), insights (per day, per table, per
  sum: amount, accuracy, median time of right answers), tests, and the
  test settings and prizes.

Every answer stores its time (`ms`, from showing the sum to the answer).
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
  library. Sounds are made with the Web Audio API (`lib/sound.ts`), confetti
  on a canvas (`lib/confetti.ts`); there are no media files. Icons are SVG
  (`components/Icons.tsx`), not emoji, so they look the same everywhere.
- The built frontend (`frontend/dist`) is embedded with `go:embed` (`embed.go`).

```
cmd/am-basisschool/     main: the HTTP server and the backup operator
embed.go                embeds frontend/dist
internal/app/           port, data dir, time zone, version
internal/logging/       logs/AM Basisschool.log, line format of the other AM apps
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
                        Toets (tests, ExamRound), Diploma (diplomas per table), Kaart, questions
  pages/                Players (start + form), PlayerHome (subjects, exercises),
                        Scoreboard, Stable
  components/           Unicorn (SVG head drawn from catalogue colours), common, Icons
  lib/                  api, router, sound, confetti
```

## Adding an exercise

1. `internal/game/game.go`: add an entry to `Exercises` with a `Check`
   function for its item keys (tables use `"AxT"`: A times the table of T).
2. `frontend/src/exercises/registry.ts`: add (or switch on) the exercise
   with its subject and groepen.
3. Add a folder under `frontend/src/exercises/<key>/` with its pages and a
   route in `App.tsx`. Rounds, answers, points, stars, unicorns, the
   scoreboard and mastery work per exercise key without changes; the
   modes (`reis`, `jacht`, `lastig`) are generic too.

## Data

- Data dir (`AM_DATA_DIR`, `/data` in the container): `Database/AM_DB.db`,
  `logs/`, `settings/backup.json` and, without Drive, `Backups/`.
- Two ways to run (README.md, "Deploy"): `docker-compose.yml` (the default
  for others: `/data` in a named volume, local backups bind-mounted on
  `/backups`) and `docker-compose.container-only.yml` (no volume and no
  folder on the host: the data lives only in the container; the owner's
  NAS uses this one, chosen with `COMPOSE_FILE` in its `.env`).
- **Backups** (`internal/backup`, `internal/gdrive`) go to one target:
  Google Drive when `settings/backup.json` is there, otherwise the local
  folder `AM_BACKUP_DIR` (default `Backups` in the data dir; `off` turns
  it off). A snapshot (`VACUUM INTO`) is made in the temp dir, zipped in
  memory as `Database/AM_DB.db` and stored as
  `YYYY_MM_DD_AM_Basisschool.zip`. Today's file is replaced 20 s after
  every finished round and every change a parent makes (players, test
  settings, prizes; changes in that window share one backup), and an
  hourly check creates it if missing. Both targets keep the last 14 days
  and the earliest file of each of the last 12 months. A broken Drive
  configuration is logged as an error; it does not fall back to local.
- `settings/backup.json` has the format of the other AM apps (a Google
  service account key with `backup_folder_id` added, and `123456789` in
  place of every newline of the private key; see README.md). It is never
  in git. The Drive folder must be shared with the service account as
  writer. In the container-only variant it lives only in the container:
  after losing the container, put it back with `docker cp` before the
  first backup runs.
- Restore: see README.md.
- Schema versions are in `store.migrations` (PRAGMA `user_version`). Add a
  step to change the schema; never edit an existing step.
- Every answer is stored (`answers`), also from rounds that were stopped.
  Only finished rounds count for stars, records and the scoreboard; a
  stopped round stays unfinished.
- Unicorn keys (`game.Unicorns`) are stored per player: never rename a key.
  Thresholds may change; an unlocked unicorn stays unlocked.
- Players are soft-deleted (`deleted = 1`); their rounds stay.

## API

| Endpoint | |
|---|---|
| `GET /api/session` | title, version, version date |
| `GET /api/catalog` | unicorns and game modes |
| `GET/POST /api/players`, `GET/PUT/DELETE /api/players/{id}` | players |
| `PUT /api/players/{id}/prefs` | player preferences (JSON, e.g. chosen tables) |
| `GET /api/players/{id}/progress?exercise=tafels` | mastery per item, tricky list, days, best per mode, recent rounds, diplomas per table, per test whether it is still locked |
| `POST /api/rounds` | start a round `{player_id, exercise, mode, settings}` |
| `POST /api/rounds/{id}/answers` | `{item, given, ms}`; the server checks and scores |
| `POST /api/rounds/{id}/finish` | totals, stars, record, new unicorns |
| `GET /api/scoreboard?exercise=tafels` | top 10 per mode, totals per player (children only) |
| `POST /api/players/{id}/unlock` | `{pin}` → `{token}`; the GUI sends it as `X-Token` and keeps it in sessionStorage (kept on a reload, gone when the tab closes); after a server restart or 12 hours the server answers 403 `pincode nodig` and the GUI asks the pin again |
| `PUT /api/players/{id}/presence` | `{view, detail, round_id}`: where a child is, for the live view (memory only) |
| `GET /api/toetsen`, `GET /api/toetsen/{key}/prize` | tests with settings, prize and the tables whose sneldiploma opens them (`need`); the prize photo |
| `GET /api/diplomas` | the two diplomas with their settings, and the order of the tables |
| `GET /api/ouder/live`, `GET /api/ouder/players/{id}/insights` | parent token: live view, insights |
| `PUT /api/ouder/toetsen/{key}`, `PUT/DELETE /api/ouder/toetsen/{key}/prize` | parent token: limit and mistakes of a test or a diploma (key `diploma`, `sneldiploma`); prize (multipart `title`, `image`) |

A player with a pin can only be changed, and only start rounds, with its
own token. The pin is stored salted and hashed; it keeps children out, it
is no security against someone with the database. Never put a real pin in
this repo.

`points()` in `frontend/src/lib/api.ts` mirrors `game.Points` so the score
shows at once; the server's numbers are what is stored.

## Local development

Go is not on the PATH of the dev container: `export PATH=$PATH:/usr/local/go/bin`.
`/tmp` is mounted noexec, so build the binary inside the repo folder.

```bash
cd frontend && npm ci && npm run build && cd ..
go vet ./... && go test ./... && go build -o am-basisschool ./cmd/am-basisschool
AM_DATA_DIR=/tmp/abtest AM_PORT=2162 ./am-basisschool     # http://localhost:2162
# frontend hot reload: Go server on 2062 and `npm run dev` (Vite proxies /api)
```

Screenshots with the Playwright of the container:
`require('/usr/lib/node_modules/@playwright/mcp/node_modules/playwright')`
with `executablePath: '/usr/bin/google-chrome'`. Headless Chrome there has no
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
`am-basisschool-carry` container, and a helper container with
`--volumes-from` where a volume is involved, because `docker cp` writes
under a volume of a container that has not run). If something fails the
carry container stays with the data; the script refuses to run while it
exists. All five transitions (fresh, to volume, volume again, back, again)
were tested on a Synology NAS on 2026-12-06. Never run `docker compose up
-d` after a build with the container-only variant, that gives an empty
container.

Check: `curl -s http://<host>:<port>/api/session` shows the new `version`.
Logs: `docker logs --tail 50 am-basisschool`.

**This repo is public.** The owner's host, SSH user, docker command, port
registration and the Drive folder are not in it; they are in the owner's
private notes (Prive repo, `IT/Eigen bouwsels/AM-Basisschool.md`, section
Techniek). Never add host names, IP addresses, folder IDs, names of
players or other personal details to this repo, its commit messages or its
tests.

## Git workflow

Commit and push directly to `main`; no feature branches, no pull requests.
Commit as `ArjanM83 <7382294+ArjanM83@users.noreply.github.com>`.
