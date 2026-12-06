# AM Basisschool

Practice games for primary school children, in the browser on the home
network. The first exercise is multiplication tables (keersommen) with a
unicorn theme: three games, tafeltoetsen with a diploma and a prize, a
scoreboard, collectible unicorns, a map of which sums are still tricky, and
a parent profile with a live view and insights. The interface is in Dutch.

One Go binary serves the React GUI, a JSON API and a read-only MCP server
(`/mcp`) on one port. Data is one SQLite file. There is **no login**: run it
only on a network you trust.

See [CLAUDE.md](CLAUDE.md) for the layout of the code, the API and how to
add an exercise.

## Run

```bash
cd frontend && npm ci && npm run build && cd ..
go build -o am-basisschool ./cmd/am-basisschool
AM_DATA_DIR=./data ./am-basisschool        # http://localhost:2062
```

Or with Docker: copy `.env.example` to `.env`, adjust it, and run
`./deploy.sh --no-pull` (see Deploy).

## Configuration

Everything about your own household lives in the app's data, not in the
code: players, groepen, pins, test settings and prizes are set in the GUI
(the parent profile).

| Variable | Default | |
|---|---|---|
| `AM_PORT` | `2062` | port of the GUI, the API and `/mcp` |
| `AM_DATA_DIR` | `.` (`/data` in the image) | database, logs and settings |
| `AM_TIMEZONE` / `TZ` | `Europe/Amsterdam` | day boundaries, backup names, logs |
| `DOCKER` | `docker` | in `.env`, for `deploy.sh`: the command that runs docker |

The data dir holds `Database/AM_DB.db`, `logs/` and, optionally,
`settings/backup.json`.

## Backups to Google Drive

Without `settings/backup.json` the app runs without backups and logs one
warning. With it, the app uploads `YYYY_MM_DD_AM_Basisschool.zip` (a
consistent snapshot of the database) to one Drive folder. Today's file is
replaced shortly after every finished round and every change a parent
makes, and an hourly check makes it if it is missing. Drive keeps the last
14 days and the earliest file of each of the last 12 months.

`settings/backup.json` is a Google service account key (the JSON file Google
gives you) with one field added:

```json
{
  "client_email": "...@....iam.gserviceaccount.com",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...",
  "backup_folder_id": "<id of the Drive folder>"
}
```

Share the Drive folder with the service account as editor. Keep this file
out of git (`.gitignore` already excludes `settings/` and `backup.json`).

Restore: unzip a backup, stop the container, copy `AM_DB.db` to
`/data/Database/AM_DB.db` with `docker cp`, remove the old `-wal` and `-shm`
files and start the container again.

## Deploy

The container keeps its data inside itself, without a volume. `deploy.sh`
(run on the Docker host, from a clone of this repo) pulls `main`, builds,
recreates the container and streams `/data` from the old container into
the new one. Do not use a plain `docker compose up -d` after a build: that
starts an empty container.
