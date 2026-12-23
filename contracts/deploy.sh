#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

RPC_URL="${RPC_URL:-http://blockchain:8545}"

if [ -z "${DEPLOYER_PRIVATE_KEY:-}" ]; then
  echo "❌ Error: DEPLOYER_PRIVATE_KEY is not set!" >&2
  echo "Set DEPLOYER_PRIVATE_KEY in the environment (see .env.example at the repo root)." >&2
  exit 1
fi

echo "🔨 Building contracts..."
forge build

echo "🚀 Deploying contracts..."
DEPLOY_OUTPUT=$(forge script script/HashStorage.s.sol \
  --rpc-url "$RPC_URL" \
  --broadcast \
  --private-key "$DEPLOYER_PRIVATE_KEY" \
  --legacy 2>&1)

echo "$DEPLOY_OUTPUT"

echo "📝 Extracting contract addresses..."

CONTRACT_ADDRESS=$(echo "$DEPLOY_OUTPUT" | grep -o 'contract HashStorage 0x[a-fA-F0-9]*' | grep -o '0x[a-fA-F0-9]*')

if [ -z "$CONTRACT_ADDRESS" ]; then
  echo "❌ Error: Could not extract contract address!"
  echo "Deploy output was:"
  echo "$DEPLOY_OUTPUT"
  exit 1
fi

echo "✅ HashStorage deployed at: $CONTRACT_ADDRESS"

TIMESTAMP=$(date -u +%Y-%m-%dT%H:%M:%SZ)
cat > "$SCRIPT_DIR/deployed-addresses.json" << EOF
{
  "HashStorage": "$CONTRACT_ADDRESS",
  "deployedAt": "$TIMESTAMP",
  "chainId": 31337
}
EOF

echo "✅ Contract addresses exported to $SCRIPT_DIR/deployed-addresses.json"
cat "$SCRIPT_DIR/deployed-addresses.json"
