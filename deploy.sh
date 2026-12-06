#!/bin/bash
# Rolls out the checked-out main on the Docker host and carries the app's
# data from the old container into the new one.
#
# The container has no volumes and no folder on the host (by design): its
# data lives only inside the container, plus the daily backup in Google
# Drive. A plain `docker compose up -d` after a build would replace the
# container with an empty one, so every rollout goes through this script,
# run on the host from the clone of this repo:
#
#   ssh <user>@<host> <path-to-clone>/deploy.sh
#
# Host-specific settings come from .env next to this script (not in git,
# see .env.example). DOCKER is the command that runs docker, for example
# "sudo -n /usr/local/bin/docker" on a Synology NAS; default "docker".
#
# What it does: git pull, build, stop the old container, stream its data
# directory into a parked "carry" container (a tar stream between two
# containers, never a file on the NAS), recreate the container, stream the
# data in, start it and wait until it is healthy. Only then the carry
# container goes. If anything fails, the carry container stays and holds
# the data: look at it before you run the script again.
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
if printf '%s\n' "$config" | grep -q '^ *volumes:'; then
	echo "deploy: docker-compose.yml mounts a volume; this app keeps its data in the container" >&2
	exit 1
fi
carry="$container-carry"
if docker container inspect "$carry" >/dev/null 2>&1; then
	echo "deploy: $carry is still there from an earlier rollout and may hold the only copy of the data." >&2
	echo "deploy: check it (docker cp $carry:$data - | tar -t | head) and remove it before running again." >&2
	exit 1
fi

docker compose build \
	--build-arg VERSION="$(git rev-parse --short HEAD)" \
	--build-arg VERSION_DATE="$(git log -1 --format=%cI)"

carried=false
if docker container inspect "$container" >/dev/null 2>&1; then
	docker create --name "$carry" "$image" >/dev/null
	echo "deploy: stopping $container and parking $data in $carry"
	docker stop -t 60 "$container" >/dev/null
	docker cp "$container:$data" - | docker cp - "$carry:$(dirname "$data")"
	carried=true
fi

docker compose up -d --no-start --force-recreate
if $carried; then
	echo "deploy: copying $data into the new $container"
	docker cp "$carry:$data" - | docker cp - "$container:$(dirname "$data")"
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
