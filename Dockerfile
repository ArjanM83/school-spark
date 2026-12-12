# Three-stage build: React frontend -> Go binary (frontend embedded) -> tiny runtime image.

FROM node:22-slim AS frontend
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM golang:1.26-alpine AS backend
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
COPY --from=frontend /src/frontend/dist ./frontend/dist
ARG VERSION=dev
ARG VERSION_DATE=
RUN CGO_ENABLED=0 go build -trimpath \
    -ldflags "-s -w -X github.com/ArjanM83/school-spark/internal/app.Version=${VERSION} -X github.com/ArjanM83/school-spark/internal/app.VersionDate=${VERSION_DATE}" \
    -o /out/school-spark ./cmd/school-spark

FROM alpine:3
COPY --from=backend /out/school-spark /usr/local/bin/school-spark
ENV TZ=Europe/Amsterdam AM_DATA_DIR=/data AM_PORT=2062
WORKDIR /data
HEALTHCHECK --interval=60s --timeout=5s CMD wget -qO- "http://127.0.0.1:${AM_PORT}/api/session" >/dev/null || exit 1
ENTRYPOINT ["/usr/local/bin/school-spark"]
