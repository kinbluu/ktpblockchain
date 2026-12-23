# Memisahkan Frontend dari Backend

Workspace Bun di root memakai `apps/frontend` (SolidJS). Aplikasi React lama di `frontend/` memakai `frontend/bun.lock` sendiri.
Dokumen ini langkah memisahkan `frontend/` menjadi app client saja setelah backend berdiri
(kontrak HTTP backend: `docs/backend-contract.md`). Path relatif terhadap `frontend/` kecuali disebut lain.

## 1. Target struktur

```
ktpblockchain/
├── package.json            # workspace root
├── bun.lock
├── backend/                # dibuat terpisah, lihat docs/backend-contract.md
├── frontend/               # TanStack Start tanpa kode server/DB
├── contracts/              # Foundry
├── docs/
└── docker-compose.yml
```

Frontend tetap TanStack Start (SSR/route rendering), tapi tidak lagi punya `createServerFn`,
route handler `/api/auth/*`, Drizzle, Pinata, atau wallet. Semua data lewat HTTP ke backend.

## 2. Hapus dari frontend

| Path | Alasan |
| --- | --- |
| `src/routes/api/auth/$.ts` | Handler Better Auth pindah ke backend |
| `src/lib/auth/auth.ts`, `src/lib/auth/functions.ts` | Server auth + `$getUser` (pakai `/api/auth/get-session`) |
| `src/lib/db/**` | Koneksi, schema, seed, migrasi → backend |
| `drizzle.config.ts`, `scripts/` (kalau hanya server) | Tooling DB |
| `src/lib/pinata.ts` | Server-only |
| `src/lib/encryption.ts` | Server-only (hash & salt) |
| `load-contracts.js` | Hanya men-set `VITE_*` yang tidak dibaca kode mana pun |
| `src/lib/env.ts` | Diganti env frontend |
| `src/services/ipfs.api.ts` | Menjadi fungsi internal backend |
| `src/services/user.api.ts` | Dead code (`updateUserKtp` tanpa handler) |

Script `db:generate`, `db:migrate`, `db:seed` di `frontend/package.json` ikut dihapus.
Dockerfile runner tidak lagi menjalankan `db:migrate`/`db:seed`; `CMD` cukup `bun run start`.

Dependency server-only yang ikut dibuang: `drizzle-orm`, `mysql2`, `drizzle-kit`, `pinata`,
`dotenv`, `tsx`, `@paralleldrive/cuid2`. `better-auth` tetap (client + plugin client),
`viem` tetap (baca event), `zod` tetap (validasi form). Audit sisa dependency setelah file di atas hilang.

## 3. Ubah di frontend

### Auth client — `src/lib/auth/client.ts`

```ts
export const authClient = createAuthClient({
  baseURL: `${import.meta.env.VITE_API_URL}/api/auth`,
  fetchOptions: { credentials: "include" },
  plugins: [usernameClient(), adminClient()],
});
```

`reactStartCookies()` dihapus (itu untuk server function TanStack Start). `$getUser` diganti
`authClient.getSession()`; `authQueryOptions.user.queryFn` memanggil itu.

### Service layer — `src/services/*.ts` + `src/services/queries.ts`

`createServerFn(...)({ data })` diganti fungsi `fetch` biasa. Contoh pemetaan:

| Server fn sekarang | Fungsi client baru |
| --- | --- |
| `createKtpRecord({ data })` | `POST /api/ktp/personal` |
| `createBlockchainKtpRecord({ data })` | `POST /api/ktp/blockchain` |
| `createBlockchainRecord({ data })` | `POST /api/ktp/blockchain/records` |
| `getKtpRecord({ data: { userId } })` | `GET /api/ktp/personal/:userId` |
| `getCidData({ data: { ipfsCid } })` | `GET /api/ktp/cid/:cid` |
| `getAllDataKtp()` | `GET /api/ktp/personal` |

Satu helper `apiFetch<T>(path, init)` cukup: prefix `VITE_API_URL`, `credentials: "include"`,
set `Content-Type: application/json`, lempar `Error` dari `{ error }` pada status non-2xx.
`queryOptions` di `queries.ts` tidak berubah selain `queryFn`. Call site (`multi-form.tsx`,
`verification-modal-admin.tsx`, route dashboard) tidak berubah kalau nama fungsi dipertahankan.

### Registrasi (ingat `autoSignIn: false`)

`multi-form.tsx` saat ini memanggil `authClient.signUp.email` lalu `createKtpRecord` dengan
`userId` dari body. Setelah split backend memakai `session.user.id`, jadi pilih salah satu
(lihat `docs/backend-contract.md` §2): sign-in eksplisit setelah sign-up, atau backend menyalakan
`autoSignIn`. Jangan kirim `userId` di body lagi.

### Blockchain read — `src/lib/blockchain.ts`

Sisakan hanya:

```ts
export const publicClient = createPublicClient({
  chain: foundry,
  transport: http(import.meta.env.VITE_RPC_URL),
});
export const STORAGE_CONTRACT_ADDRESS = import.meta.env.VITE_HASH_STORAGE_ADDRESS as Hex;
export const storageContractAbi = abi["contracts"]["src/HashStorage.sol:HashStorage"]["abi"];
```

Hapus `getAccount`, `walletClient`, private key hardcoded, dan alamat hardcoded. ABI dari
`artifacts/HashStorage.json` (sinkronkan dari `contracts/out/` setelah `forge build`).
`blockchain-trace.tsx` dan `data-access-activity.tsx` tetap memakai `publicClient` ini.

### Env frontend (`frontend/.env`)

```bash
VITE_API_URL=http://localhost:<port-backend>
VITE_RPC_URL=http://localhost:8545
VITE_HASH_STORAGE_ADDRESS=0x...
VITE_CHAIN_ID=31337
```

Hapus `DB_*`, `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `*PINATA*`, `NIK_HASH_SALT`
dari env frontend — semuanya milik backend.

### Build & Docker

- `vite.config.ts`: `optimizeDeps.exclude`/`ssr.noExternal` untuk `better-auth` dan
  `build.rollupOptions.external` bisa disederhanakan; coba hapus lalu build ulang.
- `frontend/Dockerfile` memakai konteks root dan menyalin `frontend/package.json` serta `frontend/bun.lock`,
  `.dockerignore` root membuang `node_modules`, `dist`, dan semua `.env*`; build memakai `bun load-contracts.js`
  dan `bun --bun run build` (image `oven/bun` tanpa Node), runner tidak menyalin `.env*` (env dari compose).
  Saat split: buang `COPY src`, `drizzle.config.ts` dari runner (tidak ada DB), buang step
  `db:migrate`/`db:seed` di `CMD`, dan `COPY contracts` (tidak ada di compose frontend).
- `docker-compose.yml`: service `app` tidak lagi butuh `db`, `blockchain`, `deploy-contracts`
  sebagai dependency; cukup backend. Volume `./contracts:/app/contracts:ro` dihapus.
- `load-contracts.js` dihapus dari build; alamat kontrak masuk lewat env saat build.

## 4. Urutan pengerjaan yang aman

1. Bangun backend memenuhi `docs/backend-contract.md` (auth + 6 endpoint KTP) dan jalankan terpisah.
2. Di frontend: ganti `authClient`, tambah `apiFetch`, tulis ulang service + `queries.ts` ke HTTP.
3. Sesuaikan flow register (sign-in eksplisit atau `autoSignIn`) dan uji register → admin verifikasi → dashboard.
4. Baru hapus file server (§2), dependency server, env server, dan langkah DB di Docker.
5. Uji baca on-chain (`blockchain-trace`, `data-access-activity`) dengan `VITE_RPC_URL` + alamat dari env.

Langkah 2 masih bisa jalan sebelum backend siap kalau endpoint target di-mock, tapi jangan hapus
file server sebelum semua call site pindah — itu satu-satunya jalan rollback cepat.

## 5. Cek selesai

- `rg -n "createServerFn|createFileRoute\\(\"/api/auth|@/lib/db|@/lib/pinata|@/lib/auth/auth|walletClient|privateKeyToAccount" frontend/src` → kosong.
- `rg -n "process\\.env" frontend/src` → hanya `LOG_DEBUG` (atau kosong).
- `rg -n "drizzle|mysql2|pinata" frontend/package.json` → kosong.
- `bun run --cwd frontend build` sukses, `bun run --cwd frontend dev` melayani halaman.
- Jalur utama di browser: register, login, dashboard user, admin verifikasi, trace blockchain.
