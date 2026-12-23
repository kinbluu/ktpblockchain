#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_DIR="$ROOT_DIR/apps/backend"
FRONTEND_DIR="$ROOT_DIR/apps/frontend"
CONTRACTS_DIR="$ROOT_DIR/contracts"
DEV_DIR="$ROOT_DIR/.dev"
LOG_DIR="$DEV_DIR/logs"

export PATH="${FOUNDRY_BIN:-$HOME/.foundry/bin}:$PATH"

REDEPLOY=0
STARTED_PIDS=()
ANVIL_PID=""
BACKEND_PID=""
FRONTEND_PID=""
CLEANED_UP=0

usage() {
  cat <<'EOF'
Usage: ./scripts/dev.sh [options]

Menjalankan seluruh stack development lokal:
  1. Cek/koneksi MySQL + migrasi database + seed admin (jika SEED_ADMIN_* di-set)
  2. Anvil di http://127.0.0.1:8545
  3. Deploy HashStorage jika belum ada di chain
  4. Backend Hyper di http://localhost:3001
  5. Frontend Solid di http://localhost:3000

Env dibaca (yang sudah ada di shell ikut dipakai, lalu fallback):
  .env, apps/backend/.env, apps/backend/.env.local, apps/frontend/.env,
  dan DB_* dari frontend/.env jika DATABASE_URL belum di-set.

Options:
  --redeploy   Paksa deploy ulang HashStorage ke anvil yang sedang berjalan
  -h, --help   Tampilkan bantuan ini
EOF
}

log() { printf '\033[1;34m[dev]\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[dev]\033[0m %s\n' "$*" >&2; }
fail() { printf '\033[1;31m[dev]\033[0m %s\n' "$*" >&2; exit 1; }

for arg in "$@"; do
  case "$arg" in
    --redeploy) REDEPLOY=1 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $arg" >&2; usage; exit 1 ;;
  esac
done

load_env_defaults() {
  local file="$1"
  [ -f "$file" ] || return 0
  local line key val
  while IFS= read -r line || [ -n "$line" ]; do
    line="${line#"${line%%[![:space:]]*}"}"
    [ -n "$line" ] || continue
    line="${line#export }"
    case "$line" in \#*) continue ;; esac
    [[ "$line" == *=* ]] || continue
    key="${line%%=*}"
    val="${line#*=}"
    key="${key//[[:space:]]/}"
    [[ "$key" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] || continue
    if [[ "$val" == \"*\" && "$val" == *\" ]] || [[ "$val" == \'*\' && "$val" == *\' ]]; then
      val="${val:1:${#val}-2}"
    fi
    if [ -z "${!key:-}" ]; then
      export "$key=$val"
    fi
  done < "$file"
}

load_env_defaults "$ROOT_DIR/.env"
load_env_defaults "$BACKEND_DIR/.env"
load_env_defaults "$BACKEND_DIR/.env.local"
load_env_defaults "$FRONTEND_DIR/.env"

PORT="${PORT:-3001}"
export PORT
export BETTER_AUTH_URL="${BETTER_AUTH_URL:-http://localhost:$PORT}"
export CORS_ORIGIN="${CORS_ORIGIN:-http://localhost:3000}"
export RPC_URL="${RPC_URL:-http://127.0.0.1:8545}"
export VITE_API_URL="${VITE_API_URL:-http://localhost:$PORT}"
export VITE_RPC_URL="${VITE_RPC_URL:-http://127.0.0.1:8545}"

for tool in bun anvil forge cast curl; do
  command -v "$tool" >/dev/null 2>&1 || fail "Perintah '$tool' tidak ditemukan. Pastikan bun dan Foundry ($HOME/.foundry/bin) terpasang."
done

if [ -z "${DATABASE_URL:-}" ] && [ -f "$ROOT_DIR/frontend/.env" ]; then
  DATABASE_URL="$(cd "$BACKEND_DIR" && bun -e '
    const text = await Bun.file("../../frontend/.env").text()
    const vars = {}
    for (const line of text.split("\n")) {
      const i = line.indexOf("=")
      if (i > 0) vars[line.slice(0, i).trim()] = line.slice(i + 1).trim()
    }
    if (!vars.DB_USER) process.exit(1)
    const host = vars.DB_HOST || "localhost"
    const port = vars.DB_PORT || "3306"
    const user = vars.DB_USER
    const pass = vars.DB_PASS || ""
    const name = vars.DB_NAME || "ktpblockchain"
    console.log("mysql://" + encodeURIComponent(user) + ":" + encodeURIComponent(pass) + "@" + host + ":" + port + "/" + name)
  ' 2>/dev/null || true)"
  if [ -n "$DATABASE_URL" ]; then
    export DATABASE_URL
    log "DATABASE_URL diambil dari fallback frontend/.env (DB_*)"
  fi
fi
[ -n "${DATABASE_URL:-}" ] || fail "DATABASE_URL belum di-set. Salin .env.example ke .env atau isi apps/backend/.env."

MISSING=()
for key in BETTER_AUTH_SECRET PINATA_JWT PINATA_GATEWAY NIK_HASH_SALT PRIVATE_KEY; do
  [ -n "${!key:-}" ] || MISSING+=("$key")
done
if [ "${#MISSING[@]}" -gt 0 ]; then
  fail "Env wajib belum di-set: ${MISSING[*]}. Salin .env.example ke .env lalu lengkapi nilainya."
fi

mkdir -p "$LOG_DIR"

stop_pid() {
  local pid="$1"
  kill -TERM "$pid" 2>/dev/null || true
  local child
  while IFS= read -r child; do
    [ -n "$child" ] && kill -TERM "$child" 2>/dev/null || true
  done < <(pgrep -P "$pid" 2>/dev/null || true)
}

cleanup() {
  [ "$CLEANED_UP" = "1" ] && return 0
  CLEANED_UP=1
  trap - EXIT INT TERM
  if [ "${#STARTED_PIDS[@]}" -gt 0 ]; then
    log "Menghentikan service yang dijalankan script..."
    local pid
    for pid in "${STARTED_PIDS[@]}"; do stop_pid "$pid"; done
    sleep 0.7
    for pid in "${STARTED_PIDS[@]}"; do
      if kill -0 "$pid" 2>/dev/null; then kill -KILL "$pid" 2>/dev/null || true; fi
    done
  fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

fail_with_log() {
  local name="$1" message="$2"
  if [ -f "$LOG_DIR/$name.log" ]; then
    echo "--- $name.log (30 baris terakhir) ---" >&2
    tail -n 30 "$LOG_DIR/$name.log" >&2 || true
  fi
  fail "$message"
}

wait_until() {
  local timeout="$1"
  shift
  local steps=$((timeout * 2))
  local i=0
  while ! "$@" >/dev/null 2>&1; do
    i=$((i + 1))
    if [ "$i" -ge "$steps" ]; then
      return 1
    fi
    sleep 0.5
  done
}

check_rpc() { cast block-number --rpc-url "$RPC_URL" >/dev/null 2>&1; }
check_backend() { curl -fsS -o /dev/null "http://localhost:$PORT/health" 2>/dev/null; }
check_frontend() { curl -fsS -o /dev/null "http://127.0.0.1:3000/" 2>/dev/null; }
port_in_use() {
  local port="$1"
  if command -v ss >/dev/null 2>&1; then
    ss -ltn 2>/dev/null | grep -qE "[:.]${port}[[:space:]]"
  else
    (exec 3<>"/dev/tcp/127.0.0.1/$port") 2>/dev/null || (exec 3<>"/dev/tcp/::1/$port") 2>/dev/null
  fi
}

log "Memeriksa MySQL..."
if ! (cd "$BACKEND_DIR" && bun -e '
  import mysql from "mysql2/promise"
  const url = process.env.DATABASE_URL
  try {
    const conn = await mysql.createConnection(url)
    await conn.query("SELECT 1")
    await conn.end()
    console.log("MySQL OK")
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? error.code : ""
    if (code === "ER_BAD_DB_ERROR" || (error && typeof error === "object" && error.errno === 1049)) {
      const parsed = new URL(url)
      const dbName = decodeURIComponent(parsed.pathname.replace(/^\//, ""))
      parsed.pathname = "/"
      const admin = await mysql.createConnection(parsed.toString())
      await admin.query("CREATE DATABASE IF NOT EXISTS `" + dbName.replaceAll("`", "``") + "` CHARACTER SET utf8mb4")
      await admin.end()
      console.log("Database " + dbName + " dibuat")
    } else {
      console.error(error instanceof Error ? error.message : String(error))
      process.exit(1)
    }
  }
'); then
  fail "Tidak bisa terhubung ke MySQL. Pastikan MySQL hidup (misalnya 'docker compose up -d db') dan DATABASE_URL benar."
fi

log "Menjalankan migrasi database..."
if ! (cd "$BACKEND_DIR" && bun run db:migrate) > "$LOG_DIR/migrate.log" 2>&1; then
  tail -n 30 "$LOG_DIR/migrate.log" >&2
  fail "Migrasi database gagal."
fi

if [ -n "${SEED_ADMIN_EMAIL:-}" ] && [ -n "${SEED_ADMIN_PASSWORD:-}" ]; then
  log "Menjalankan seed admin..."
  if ! (cd "$BACKEND_DIR" && bun run db:seed) > "$LOG_DIR/seed.log" 2>&1; then
    tail -n 30 "$LOG_DIR/seed.log" >&2
    fail "Seed admin gagal."
  fi
  tail -n 1 "$LOG_DIR/seed.log"
elif [ -n "${SEED_ADMIN_EMAIL:-}" ] || [ -n "${SEED_ADMIN_PASSWORD:-}" ]; then
  warn "SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD tidak lengkap; seed admin dilewati."
fi

if check_rpc; then
  log "RPC sudah aktif di $RPC_URL"
else
  if [ "$RPC_URL" != "http://127.0.0.1:8545" ]; then
    fail "RPC_URL $RPC_URL tidak bisa diakses. Nyalakan node tersebut atau pakai Anvil lokal http://127.0.0.1:8545."
  fi
  if port_in_use 8545; then
    fail "Port 8545 sudah dipakai proses lain."
  fi
  log "Menjalankan Anvil di http://127.0.0.1:8545..."
  anvil --host 127.0.0.1 --port 8545 > "$LOG_DIR/anvil.log" 2>&1 &
  ANVIL_PID=$!
  STARTED_PIDS+=("$ANVIL_PID")
  wait_until 15 check_rpc || fail_with_log anvil "Anvil gagal start."
fi

CHAIN_ID="$(cast chain-id --rpc-url "$RPC_URL" 2>/dev/null || true)"
if [ "$CHAIN_ID" != "31337" ]; then
  warn "Chain ID RPC = ${CHAIN_ID:-unknown} (diharapkan 31337 untuk Anvil)."
fi

read_deployed_address() {
  bun -e '
    const json = await Bun.file(process.argv[1]).json().catch(() => ({}))
    console.log(typeof json.HashStorage === "string" ? json.HashStorage : "")
  ' "$CONTRACTS_DIR/deployed-addresses.json"
}

contract_has_code() {
  local address="$1"
  local code
  code="$(cast code "$address" --rpc-url "$RPC_URL" 2>/dev/null || echo "0x")"
  [ -n "$code" ] && [ "$code" != "0x" ]
}

ADDRESS="${HASH_STORAGE_ADDRESS:-}"
if [ -z "$ADDRESS" ] && [ -f "$CONTRACTS_DIR/deployed-addresses.json" ]; then
  ADDRESS="$(read_deployed_address)"
fi

NEED_DEPLOY=0
if [ "$REDEPLOY" = "1" ]; then
  NEED_DEPLOY=1
elif [ -z "$ADDRESS" ] || ! contract_has_code "$ADDRESS"; then
  NEED_DEPLOY=1
fi

if [ "$NEED_DEPLOY" = "1" ]; then
  [ -n "${DEPLOYER_PRIVATE_KEY:-}" ] || fail "DEPLOYER_PRIVATE_KEY belum di-set (diperlukan untuk deploy kontrak)."
  log "Deploy HashStorage ke $RPC_URL..."
  if ! (cd "$CONTRACTS_DIR" && DEPLOYER_PRIVATE_KEY="$DEPLOYER_PRIVATE_KEY" RPC_URL="$RPC_URL" ./deploy.sh) > "$LOG_DIR/deploy.log" 2>&1; then
    tail -n 40 "$LOG_DIR/deploy.log" >&2
    fail "Deploy kontrak gagal."
  fi
  ADDRESS="$(read_deployed_address)"
  [ -n "$ADDRESS" ] || fail "Gagal membaca alamat HashStorage dari contracts/deployed-addresses.json."
  log "HashStorage siap di $ADDRESS"
else
  log "HashStorage sudah aktif di $ADDRESS"
fi

export HASH_STORAGE_ADDRESS="$ADDRESS"
export VITE_HASH_STORAGE_ADDRESS="$ADDRESS"

if [[ "${PINATA_JWT:-}" == replace-* || "${PINATA_JWT:-}" == your_* ]]; then
  warn "PINATA_JWT masih placeholder; upload IPFS/verifikasi KTP akan gagal sampai JWT asli diisi."
fi

if port_in_use "$PORT"; then
  fail "Port $PORT sudah dipakai. Matikan proses backend lain terlebih dahulu."
fi

log "Menjalankan backend di http://localhost:$PORT ..."
(cd "$BACKEND_DIR" && exec bun run dev) >> "$LOG_DIR/backend.log" 2>&1 &
BACKEND_PID=$!
STARTED_PIDS+=("$BACKEND_PID")
wait_until 25 check_backend || fail_with_log backend "Backend gagal start."

if port_in_use 3000; then
  fail "Port 3000 sudah dipakai. Matikan proses frontend lain terlebih dahulu."
fi

log "Menjalankan frontend di http://localhost:3000 ..."
(cd "$FRONTEND_DIR" && exec bun run dev -- --host 127.0.0.1) >> "$LOG_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!
STARTED_PIDS+=("$FRONTEND_PID")
wait_until 30 check_frontend || fail_with_log frontend "Frontend gagal start."

printf '\n'
log "Semua service siap:"
printf '  Frontend : http://localhost:3000\n'
printf '  Backend  : http://localhost:%s\n' "$PORT"
printf '  RPC      : %s\n' "$RPC_URL"
printf '  Kontrak  : %s\n' "$ADDRESS"
printf '  Logs     : %s\n' "$LOG_DIR"
log "Tekan Ctrl+C untuk menghentikan semua service."

while true; do
  for pair in "backend:$BACKEND_PID" "frontend:$FRONTEND_PID" "anvil:$ANVIL_PID"; do
    name="${pair%%:*}"
    pid="${pair#*:}"
    [ -n "$pid" ] || continue
    if ! kill -0 "$pid" 2>/dev/null; then
      warn "Service $name berhenti tak terduga."
      if [ -f "$LOG_DIR/$name.log" ]; then tail -n 30 "$LOG_DIR/$name.log" >&2 || true; fi
      exit 1
    fi
  done
  sleep 1
done
