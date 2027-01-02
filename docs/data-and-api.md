# School Spark: data and API

Moved out of `CLAUDE.md` on 2026-12-09.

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
  `YYYY_MM_DD_School_Spark.zip`. Today's file is replaced 20 s after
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
  Answers with a digit missing are in `slips` and count nowhere (games.md).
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
| `GET /api/players/{id}/progress?exercise=tafels` | mastery per item (with `recent_ms`, the median time of the latest 5 right answers), tricky list, days, best per mode, recent rounds, the tables that are still closed (`locked_tables`), diplomas per table (with `practise_left`: right answers to sums of that table still needed in a game before the next sneldiploma attempt), per test whether it is still locked, per story of the Heksenbos how often it was finished, and the highest maze of the Doolhof that was finished (`mazes`) |
| `POST /api/rounds` | start a round `{player_id, exercise, mode, settings}` |
| `POST /api/rounds/{id}/answers` | `{item, given, ms, seq}`; the server checks and scores. `seq` (optional) is the number of the answer in the round: one that is stored already is not stored again, so the browser may repeat a request that failed. In a Doolhof `ms` is ignored and stored as 0, "no time". An answer with a digit missing comes back with `slip: true` and does not count |
| `POST /api/rounds/{id}/finish` | totals, stars (0 to 3, and 4 for a perfect round: the superster), record, new unicorns; after a failed diploma `practise_left` |
| `GET /api/scoreboard?exercise=tafels` | top 10 per mode, totals per player (children only) |
| `POST /api/players/{id}/unlock` | `{pin}` → `{token}`; the GUI keeps it in localStorage and sends the tokens of every profile opened on that device as `X-Token` (comma separated). The session is in the database (table `sessions`, a SHA-256 of the token) and lasts until it is locked, the pin is changed (`PUT /api/players/{id}` with a `pin` ends every other session of that player) or it was not used for a year; then the server answers 403 `pincode nodig` and the GUI asks the pin again |
| `PUT /api/players/{id}` with `pin_always` | `true`: the profile asks for its pin every time; ends every other session, and later ones after 12 hours without use (`store.SessionShort`) |
| `POST /api/players/{id}/lock` | ends the session of the request's token of that player (lock the profile on this device) |
| `GET /api/auth` | `{players: [...]}`: per token in `X-Token` the player it still opens, 0 when it no longer holds; the GUI drops those after a 403 |
| `PUT /api/players/{id}/presence` | `{view, detail, round_id}`: where a child is, for the live view (memory only) |
| `GET /api/toetsen`, `GET /api/toetsen/{key}/prize` | tests with settings, prize and the tables whose sneldiploma opens them (`need`); the prize photo |
| `GET /api/diplomas` | the two diplomas with their settings, and the order of the tables |
| `GET /api/ouder/live`, `GET /api/ouder/players/{id}/insights` | parent token: live view, insights |
| `PUT /api/ouder/toetsen/{key}`, `PUT/DELETE /api/ouder/toetsen/{key}/prize` | parent token: the mistakes allowed of a test (`{max_mistakes}`; the time per sum is fixed, and a diploma has no settings); prize (multipart `title`, `image`) |

A player with a pin can only be changed, and only start rounds, with its
own token. The pin is stored salted and hashed; it keeps children out, it
is no security against someone with the database. Never put a real pin in
this repo.

`points()` in `frontend/src/lib/api.ts` mirrors `game.Points` so the score
shows at once; the server's numbers are what is stored.
