#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$SCRIPT_DIR"

forge build >/dev/null

ABI_JSON="$(forge inspect src/HashStorage.sol:HashStorage abi --json)"

printf '%s\n' "$ABI_JSON" > "$ROOT_DIR/apps/backend/src/lib/abi/HashStorage.json"
printf '%s\n' "$ABI_JSON" > "$ROOT_DIR/apps/frontend/src/lib/HashStorage.json"

echo "✅ HashStorage ABI synced to backend and frontend"
