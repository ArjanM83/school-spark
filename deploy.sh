#!/bin/bash
# Rolls out the checked-out main on the Docker host, run from the clone of
# this repo:
#
#   ssh <user>@<host> <path-to-clone>/deploy.sh
#
# Host-specific settings come from .env next to this script (not in git,
# see .env.example). DOCKER is the command that runs docker, for example
# "sudo -n /usr/local/bin/docker" on a Synology NAS; default "docker".
# COMPOSE_FILE picks the compose file (docker compose reads it from .env).
#
# What it does: git pull, build, recreate the container and wait until it
# is healthy. With docker-compose.yml the data is in a volume and simply
# stays. With the container-only variant, and when switching between the
# two, the script also carries the data: it stops the old container, streams its data dir into a
# parked "carry" container (a tar stream between two containers, never a
# file on the host), recreates the container and streams the data in. Only
# when the new container is healthy the carry container goes. If anything
# fails, the carry container stays and holds the data: look at it before
# you run the script again.
#
# Options: --no-pull builds what is checked out without pulling first.
set -euo pipefail
cd "$(dirname "$0")"

docker_cmd=docker
if [ -f .env ]; then
	line=$(sed -n 's/^DOCKER=//p' .env | tail -n1 | tr -d "\"'")
	if [ -n "$line" ]; then docker_cmd=$line; fi
fi
# shellcheck disable=SC2086 # the command may have arguments (sudo -n ...)
docker() { $docker_cmd "$@"; }

if [ "${1:-}" != "--no-pull" ]; then
	git pull --ff-only
fi

config=$(docker compose config)
field() { printf '%s\n' "$config" | sed -n "s/^ *$1: *//p" | head -n1 | tr -d "\"'"; }
container=$(field container_name)
image=$(field image)
data=$(field AM_DATA_DIR)
if [ -z "$container" ] || [ -z "$image" ] || [ -z "$data" ]; then
	echo "deploy: container_name, image or AM_DATA_DIR missing in docker-compose.yml" >&2
	exit 1
fi
carry="$container-carry"
if docker container inspect "$carry" >/dev/null 2>&1; then
	echo "deploy: $carry is still there from an earlier rollout and may hold the only copy of the data." >&2
	echo "deploy: check it (docker cp $carry:$data - | tar -t | head) and remove it before running again." >&2
	exit 1
fi

# Folders on the host that are bind-mounted must exist: not every docker
# engine makes them (Synology's does not).
printf '%s\n' "$config" | awk '/type: bind/ { b = 1; next } b && /source:/ { print $2; b = 0 }' |
	while read -r dir; do mkdir -p "$dir"; done

docker compose build \
	--build-arg VERSION="$(git rev-parse --short HEAD)" \
	--build-arg VERSION_DATE="$(git log -1 --format=%cI)"

# mounted <container>: is the data dir a mount (a volume) in the container?
mounted() { docker inspect -f '{{range .Mounts}}{{println .Destination}}{{end}}' "$1" | grep -qx "$data"; }
# The data stays in the volume when the old container and the new
# configuration both mount the data dir; otherwise it is carried.
new_mounted=false
if printf '%s\n' "$config" | grep -qx " *target: $data"; then new_mounted=true; fi
carried=false
if docker container inspect "$container" >/dev/null 2>&1 &&
	! { $new_mounted && mounted "$container"; }; then
	docker create --name "$carry" "$image" >/dev/null
	echo "deploy: stopping $container and parking $data in $carry"
	docker stop -t 60 "$container" >/dev/null
	if mounted "$container"; then
		# docker cp does not reliably see a volume of a stopped container:
		# read it in a helper that mounts the old container's volumes.
		docker run --rm --volumes-from "$container" --entrypoint tar "$image" \
			-c -C "$(dirname "$data")" "$(basename "$data")" |
			docker cp - "$carry:$(dirname "$data")"
	else
		docker cp "$container:$data" - | docker cp - "$carry:$(dirname "$data")"
	fi
	carried=true
fi

docker compose up -d --no-start --force-recreate
if $carried; then
	echo "deploy: copying $data into the new $container"
	if mounted "$container"; then
		# docker cp into a container that has not run writes under the
		# volume instead of into it: unpack in a helper that mounts the
		# new container's volumes.
		docker cp "$carry:$data" - |
			docker run -i --rm --volumes-from "$container" --entrypoint tar "$image" -x -C "$(dirname "$data")"
	else
		docker cp "$carry:$data" - | docker cp - "$container:$(dirname "$data")"
	fi
fi
docker start "$container" >/dev/null

echo -n "deploy: waiting for $container to become healthy"
for _ in $(seq 1 60); do
	status=$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}' "$container")
	if [ "$status" = healthy ] || [ "$status" = none ]; then
		echo " $status"
		if $carried; then
			docker rm "$carry" >/dev/null
		fi
		echo "deploy: $container runs $(git rev-parse --short HEAD)"
		exit 0
	fi
	echo -n .
	sleep 5
done
echo " still $status after 5 minutes"
echo "deploy: $carry is kept with the old data; logs: $docker_cmd logs --tail 50 $container" >&2
exit 1
