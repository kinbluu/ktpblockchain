# backend

Hyper API for KTP Blockchain. Server-side code moved from `frontend/` per
`docs/backend-contract.md`.

## Setup

```bash
cp .env.example .env   # fill in the values
bun install
bun run db:migrate
SEED_ADMIN_EMAIL=admin@example.com \
SEED_ADMIN_PASSWORD='...' \
SEED_ADMIN_USERNAME=admin \
bun run db:seed
bun run dev
```

`HASH_STORAGE_ADDRESS` is optional; when unset, the app reads
`contracts/deployed-addresses.json` from the repo root.

## Endpoints

- Better Auth: `/api/auth/*` (signUp.email, signIn.email, signIn.username, signOut, getSession)
- `POST /api/ktp/personal` — session required, uses `session.user.id`
- `POST /api/ktp/blockchain` — admin
- `POST /api/ktp/blockchain/records` — admin
- `GET /api/ktp/personal/:userId` — self or admin
- `GET /api/ktp/personal` — admin
- `GET /api/ktp/cid/:cid` — session required

Errors use Hyper's envelope: `{ "error": { "status", "code", "message", ... } }`.

## Scripts

- `bun run dev` / `bun run start`
- `bun run db:generate` / `bun run db:migrate` / `bun run db:seed`
- `bun run test`, `bun run typecheck`, `bun run lint`
- `bunx hyper routes`, `bunx hyper security --check`, `bunx hyper build src/app.ts`
