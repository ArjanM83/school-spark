# School Spark

Practice games for primary school children, in the browser on the home
network. The first exercise is multiplication tables (keersommen) with a
unicorn theme: three games, a 3D maze where sums open the way (the Doolhof), stories in chapters with sums in between (witches in the Heksenbos, Christmas elves in the Elfendorp, unicorns in the Eenhoornvallei), a golden fourth star for a perfect round, diplomas per table that open the tafeltoetsen,
tests with a diploma and a prize, a scoreboard, collectible unicorns, a map
of which sums are still tricky, and a parent profile with a live view and
insights. The interface is in Dutch.

One Go binary serves the React GUI, a JSON API and a read-only MCP server
(`/mcp`) on one port. Data is one SQLite file. There is **no login**: run it
only on a network you trust.

See [CLAUDE.md](CLAUDE.md) for the layout of the code, the API and how to
add an exercise.

## Run

With Docker (data in a volume, daily backups in `./backups`):

```bash
cp .env.example .env        # adjust if you like
./deploy.sh --no-pull       # or: mkdir -p backups && docker compose up -d --build
```

Without Docker:

```bash
cd frontend && npm ci && npm run build && cd ..
go build -o school-spark ./cmd/school-spark
AM_DATA_DIR=./data ./school-spark        # http://localhost:2062
```

Then open the app, add a parent profile (with a pin) and the children.

## Configuration

Everything about your own household lives in the app's data, not in the
code: players, groepen, pins, test settings and prizes are set in the GUI
(the parent profile).

| Variable | Default | |
|---|---|---|
| `AM_PORT` | `2062` | port of the GUI, the API and `/mcp` |
| `AM_DATA_DIR` | `.` (`/data` in the image) | database, logs and settings |
| `AM_TIMEZONE` / `TZ` | `Europe/Amsterdam` | day boundaries, backup names, logs |
| `AM_BACKUP_DIR` | `Backups` in the data dir (`/backups` with Docker) | local backups; `off` turns them off |
| `AM_BACKUP_HOST_DIR` | `./backups` | in `.env`: the host folder mounted on `/backups` |
| `DOCKER` | `docker` | in `.env`, for `deploy.sh`: the command that runs docker |
| `COMPOSE_FILE` | `docker-compose.yml` | in `.env`: `docker-compose.container-only.yml` for the variant without volumes |

The data dir holds `Database/AM_DB.db`, `logs/` and, optionally,
`settings/backup.json`.

## Backups

Every day there is one backup, `YYYY_MM_DD_School_Spark.zip`, with a
consistent snapshot of the database. Today's file is replaced shortly after
every finished round and every change a parent makes, and an hourly check
makes it if it is missing. The last 14 days and the earliest file of each
of the last 12 months are kept. The log says where the backups go.

The backups go to **one** place:

- **Google Drive**, when `settings/backup.json` is in the data dir (see
  below). Then nothing is written locally.
- Otherwise a **local folder**: `AM_BACKUP_DIR`. With `docker-compose.yml`
  that is `./backups` on the host (`AM_BACKUP_HOST_DIR`), outside the
  container and the volume, so you can copy it to your own backup. Without
  Docker it is `Backups` in the data dir.

### Google Drive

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

Share the Drive folder with the service account as editor and put the file
in the container with `docker cp backup.json school-spark:/data/settings/`.
Keep it out of git (`.gitignore` already excludes `settings/` and
`backup.json`).

### Restore

Unzip a backup, stop the container, copy `AM_DB.db` to
`/data/Database/AM_DB.db`, remove the old `-wal` and `-shm` files and start
the container again. With the volume, a helper container is the easiest
way: `docker run --rm -v "$PWD":/in --volumes-from school-spark alpine sh -c
'cp /in/Database/AM_DB.db /data/Database/ && rm -f /data/Database/AM_DB.db-wal /data/Database/AM_DB.db-shm'`.

## Deploy

`deploy.sh`, run on the Docker host from a clone of this repo, pulls `main`,
builds, recreates the container and waits until it is healthy.

- With `docker-compose.yml` the database is in the volume `data` and
  stays there.
- `docker-compose.container-only.yml` keeps the data only inside the
  container, without any volume or folder on the host (choose it with
  `COMPOSE_FILE` in `.env`; then use Google Drive for backups). `deploy.sh`
  carries the data from the old container to the new one. Never run a plain
  `docker compose up -d` after a build with this variant: that starts an
  empty container.
- Switching between the two is safe with `deploy.sh`: it carries the data
  across.

## License

MIT, see [LICENSE](LICENSE).
