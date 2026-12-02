#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
SCRIPTS="$ROOT/.claude/skills/verify-portfolio/scripts"
VERIFY_DIR="$ROOT/.verify"

usage() {
  cat <<'EOF'
usage:
  verify.sh launch [RUN_ID]          build into .verify/RUN_ID/dist and start a private preview server
  verify.sh doctor RUN_ID            read-only health check of that instance
  verify.sh drive RUN_ID <args...>   run scripts/drive.mjs against that instance
  verify.sh cleanup RUN_ID           stop the server, delete the build; evidence stays
EOF
  exit 2
}

run_dir() { echo "$VERIFY_DIR/$1"; }

load_state() {
  local dir; dir="$(run_dir "$1")"
  [[ -f "$dir/state.env" ]] || { echo "no run '$1' in $VERIFY_DIR" >&2; exit 1; }
  # shellcheck disable=SC1091
  source "$dir/state.env"
}

pnpm_cmd() {
  local want; want="$(node -p 'require("./package.json").packageManager.split("@")[1]')"
  if [[ "$(pnpm --version 2>/dev/null || true)" == "$want" ]]; then
    pnpm "$@"
  else
    # The user's global pnpm cannot always switch to the pinned version (broken native-binary install).
    npx -y "pnpm@$want" "$@"
  fi
}

free_port() {
  local p
  for p in $(seq 4400 4499); do
    if ! lsof -nP -iTCP:"$p" -sTCP:LISTEN >/dev/null 2>&1; then echo "$p"; return; fi
  done
  echo "no free port in 4400-4499" >&2; exit 1
}

listener_pid() { lsof -nP -t -iTCP:"$1" -sTCP:LISTEN 2>/dev/null | head -1; }

cmd_launch() {
  local run="${1:-$(date +%Y%m%d-%H%M%S)-$$}"
  local dir; dir="$(run_dir "$run")"
  [[ -e "$dir/state.env" ]] && { echo "run '$run' already exists" >&2; exit 1; }
  mkdir -p "$dir/evidence"
  cd "$ROOT"

  [[ -x node_modules/.bin/astro ]] || pnpm_cmd install --frozen-lockfile
  node_modules/.bin/playwright install chromium-headless-shell > "$dir/playwright-install.log" 2>&1 \
    || { echo "playwright browser install failed, see $dir/playwright-install.log" >&2; exit 1; }

  date +%s > "$dir/build.stamp"
  git rev-parse HEAD > "$dir/git-head"
  node_modules/.bin/astro build --outDir "$dir/dist" > "$dir/build.log" 2>&1 \
    || { echo "build failed, see $dir/build.log" >&2; tail -20 "$dir/build.log" >&2; exit 1; }

  local port; port="$(free_port)"
  nohup node_modules/.bin/astro preview --outDir "$dir/dist" --host 127.0.0.1 --port "$port" --ignore-lock \
    > "$dir/server.log" 2>&1 &
  local launcher=$!
  local url="http://127.0.0.1:$port"

  local ok=""
  for _ in $(seq 1 60); do
    if curl -sf "$url/" 2>/dev/null | grep -q '<h1>Wataru Ono</h1>'; then ok=1; break; fi
    kill -0 "$launcher" 2>/dev/null || break
    sleep 0.5
  done
  local server; server="$(listener_pid "$port" || true)"
  cat > "$dir/state.env" <<EOF
RUN_ID=$run
PORT=$port
URL=$url
LAUNCHER_PID=$launcher
SERVER_PID=${server:-}
EOF
  if [[ -z "$ok" ]]; then
    echo "preview never became ready, see $dir/server.log" >&2
    cmd_cleanup "$run" >&2
    exit 1
  fi
  echo "RUN_ID=$run"
  echo "URL=$url"
  echo "EVIDENCE=$dir/evidence"
}

cmd_doctor() {
  load_state "$1"
  local dir; dir="$(run_dir "$1")"
  local fail=0
  check() { if eval "$2"; then echo "ok   $1"; else echo "FAIL $1"; fail=1; fi; }
  check "server pid $SERVER_PID alive" "kill -0 '$SERVER_PID' 2>/dev/null"
  check "port $PORT owned by pid $SERVER_PID" "[[ \"\$(listener_pid $PORT)\" == '$SERVER_PID' ]]"
  check "GET $URL/ returns the portfolio" "curl -sf '$URL/' | grep -q '<title>Wataru Ono</title>'"
  local img; img="$(curl -sf "$URL/" | grep -o '/_astro/avatar[^"]*\.webp' | head -1 || true)"
  check "optimized avatar ${img:-<missing>} served" "[[ -n '$img' ]] && curl -sf -o /dev/null '$URL$img'"
  local stale
  stale="$(cd "$ROOT" && find src public astro.config.mjs package.json -type f -newer "$dir/build.stamp" 2>/dev/null | head -3 || echo "(no build.stamp: run was cleaned up)")"
  check "build is newer than src/public/config (built from $(cut -c1-7 "$dir/git-head"))" "[[ -z '$stale' ]]"
  [[ -n "$stale" ]] && echo "     changed since build: $stale"
  return $fail
}

cmd_drive() {
  local run="$1"; shift
  load_state "$run"
  VERIFY_URL="$URL" VERIFY_OUT="$(run_dir "$run")/evidence" node "$SCRIPTS/drive.mjs" "$@"
}

cmd_cleanup() {
  local dir; dir="$(run_dir "$1")"
  if [[ -f "$dir/state.env" ]]; then
    load_state "$1"
    local pid
    for pid in ${SERVER_PID:-} ${LAUNCHER_PID:-}; do
      kill "$pid" 2>/dev/null || true
    done
    sleep 1
    for pid in ${SERVER_PID:-} ${LAUNCHER_PID:-}; do
      kill -0 "$pid" 2>/dev/null && kill -9 "$pid" 2>/dev/null || true
    done
    if [[ -n "${PORT:-}" ]] && lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
      echo "warning: port $PORT still has a listener that this run did not start; left alone" >&2
    fi
  fi
  rm -rf "$dir/dist" "$dir/build.stamp"
  echo "cleaned $1; evidence kept in $dir/evidence"
}

[[ $# -ge 1 ]] || usage
sub="$1"; shift
case "$sub" in
  launch) cmd_launch "$@" ;;
  doctor) [[ $# -eq 1 ]] || usage; cmd_doctor "$1" ;;
  drive) [[ $# -ge 2 ]] || usage; cmd_drive "$@" ;;
  cleanup) [[ $# -eq 1 ]] || usage; cmd_cleanup "$1" ;;
  *) usage ;;
esac
