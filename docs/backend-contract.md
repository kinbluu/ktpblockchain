# Kontrak Backend — Ekstraksi dari `frontend/` (TanStack Start)

Peta apa yang dipisah dari `frontend/` dan kontrak HTTP yang harus dipenuhi backend pengganti.
Semua path relatif terhadap `frontend/` kecuali disebut lain. Ditulis dari kode saat ini,
bukan dari README (README sudah tidak sinkron di beberapa tempat).

## 1. Peta kepemilikan: server vs client

Saat ini server-side ada di `frontend/` karena TanStack Start fullstack (`createServerFn`, route handler, SSR).

### Pindah ke backend

| Path sekarang | Isi | Catatan |
| --- | --- | --- |
| `src/lib/auth/auth.ts` | Better Auth server (`drizzleAdapter`, `username()`, `admin()`, session 7 hari) | Pindah utuh |
| `src/routes/api/auth/$.ts` | Handler `/api/auth/*` (GET/POST) → `auth.handler` | Pindah, mount di `/api/auth/*` |
| `src/lib/auth/functions.ts` | `$getUser` (baca session dari cookie request) | Ganti `/api/auth/get-session` bawaan Better Auth |
| `src/lib/db/index.ts` | Koneksi Drizzle MySQL (`DATABASE_URL`) | Pindah |
| `src/lib/db/schema/*.ts` | Semua skema tabel (13 tabel) | Pindah; lihat §3 |
| `src/lib/db/seed.ts` | Seed 2 admin (email/password hardcoded) | Pindah ke script backend; jangan hardcode di kode |
| `src/lib/db/migrations/` | SQL migrasi | Pindah |
| `drizzle.config.ts` | Konfigurasi Drizzle Kit | Pindah |
| `src/lib/pinata.ts` | SDK Pinata (`VITE_PINATA_JWT`, `VITE_PINATA_GATEWAY`) | Pindah; rename env jadi tanpa `VITE_` |
| `src/lib/encryption.ts` | `generateHashBlockchain`, `hashNik`, `generateShortHash`, `verifyHashBlockchain` | Pindah ke backend |
| `src/lib/blockchain.ts` | `publicClient`, `walletClient` + **private key hardcoded**, alamat kontrak hardcoded, ABI | Pecah: bagian write/wallet → backend; bagian read → frontend (lihat §4) |
| `src/services/ktp.services.ts` | 6 server function (DB, IPFS, tx on-chain, baca CID) | Jadi endpoint §2 |
| `src/services/ipfs.api.ts` | `$uploadData` (upload JSON privat ke Pinata) | Jadi fungsi internal backend, tidak perlu endpoint publik |
| `src/services/user.api.ts` | `updateUserKtp` | **Dead code**: hanya validator tanpa handler. Buang, jangan di-port |
| `src/lib/env.ts` | Export env var | Pindah/buang, backend baca `process.env` langsung |

### Tetap di frontend

| Path sekarang | Perubahan saat split |
| --- | --- |
| `src/lib/auth/client.ts` | `baseURL` ke URL backend, `fetchOptions.credentials = "include"`; `reactStartCookies()` hanya untuk server function TanStack Start |
| `src/lib/auth/utils.ts` | Tetap (murni) |
| `src/services/queries.ts` | `queryFn` jadi `fetch` ke backend, bukan `createServerFn` |
| `src/services/ktp.services.ts` (nama file) | Jadi klien HTTP tipis, bukan server fn |
| `src/features/**`, `src/components/**`, `src/routes/**`, `src/hooks/**`, UI | Tetap; panggil backend via HTTP |
| `src/features/**/types/*`, alias data | `PersonalInfoSchema`, `AllFormSchema`, `MetadataSchema`, `PersonalInfo` dipakai backend juga → jadikan source of truth bersama (package `shared/` atau kontrak §2) |
| `src/lib/blockchain.ts` (bagian baca) | Hanya `publicClient` + `storageContractAbi` + alamat dari env `VITE_*`; tanpa `walletClient`, tanpa private key |
| `server.ts`, `Dockerfile`, `vite.config.ts` | Tetap sebagai server render frontend saja |
| `artifacts/HashStorage.json`, `load-contracts.js` | ABI dibutuhkan frontend (baca event); alamat dari `contracts/deployed-addresses.json` atau env |

Yang harus dihapus dari frontend setelah split: `src/routes/api/auth/$.ts`, dependencies server saja
(`drizzle-orm`, `mysql2`, `better-auth` server plugins, `pinata`, `@paralleldrive/cuid2` kalau hanya DB,
`tsx`/seed script), `drizzle.config.ts`, `src/lib/db/`, `src/lib/auth/auth.ts`, `src/lib/pinata.ts`,
`src/lib/encryption.ts`.

## 2. Kontrak HTTP

Konvensi: JSON, prefix `/api`. Auth = cookie session Better Auth (dikirim browser dengan
`credentials: "include"`). Backend harus set CORS untuk origin frontend + `Access-Control-Allow-Credentials: true`.

### Auth — `/api/auth/*` (disediakan Better Auth, jangan ditulis ulang)

Frontend memakai: `signUp.email`, `signIn.email`, `signIn.username`, `signOut`, `getSession`.
Session cookie dari `betterAuth` tetap dipakai untuk semua endpoint non-auth di bawah.

`GET /api/auth/get-session` → `{ user, session } | null`. Menggantikan `$getUser`.

### KTP

| Method & path | Auth | Body / query | Response | Asal kode |
| --- | --- | --- | --- | --- |
| `POST /api/ktp/personal` | session (userId **dari session**, bukan body) | field `personal_info` tanpa `userId` (lihat §3) | `{ id }` | `createKtpRecord` |
| `POST /api/ktp/blockchain` | session + role admin | field `PersonalInfo` | `{ ipfsCid, ipfsUrl, txHash, blockNumber, generateHash, blockchainDate, metadata, contractRecordId }` | `createBlockchainKtpRecord` |
| `POST /api/ktp/blockchain/records` | session + role admin | `{ personalId, contractRecordId, ipfsCid, ipfsUrl, txHash, blockNumber, generateHash, blockchainDate, metadata }` | `{ id }` | `createBlockchainRecord` |
| `GET /api/ktp/personal/:userId` | session (hanya diri sendiri / admin) | — | `personal_info` row; `404` kalau tidak ada (sekarang `throw`) | `getKtpRecord` |
| `GET /api/ktp/personal` | session + role admin | — | `personal_info[]` | `getAllDataKtp` |
| `GET /api/ktp/cid/:cid` | session | — | JSON hasil dekripsi/parse konten Pinata (`cipher` gateway privat) | `getCidData` |

Aturan yang harus dipertahankan dari perilaku sekarang:

- `POST /api/ktp/personal`: tolak duplikat `nik` (`409`); insert `personal_info` dengan `status = "PENDING"`, `isVerified = false`.
- `POST /api/ktp/blockchain` urutan: upload JSON privat ke Pinata (`metadata.name = "metadata-ktp"`) → `ipfsUrl = https://<PINATA_GATEWAY>/ipfs/<cid>` → hash `sha256(`${cid}:${Date.now()}`)` → `HashStorage.storeHash(cid, metadataString)` dengan wallet backend → tunggu receipt → ambil `block.timestamp` → decode event `HashStored` untuk `id` (`contractRecordId`). `metadata = { id: "E-KTP", nik, fullName: nama_lengkap, province: provinsi, city: kota }`.
- `POST /api/ktp/blockchain/records`: insert `blockchain_ktp_records` lalu update `personal_info` set `status = "VERIFIED"`, `isVerified = true`, `verifiedAt = now`. Keduanya harus satu transaksi DB.
- Error sekarang berbentuk `Error` biasa via server fn; backend boleh pakai `{ error: string }` + status HTTP. Frontend perlu disesuaikan sekali saja.

Frontend flow yang memanggilnya:

1. Register (`multi-form.tsx`).
   - **Perilaku sekarang**: `authClient.signUp.email` → `createKtpRecord({ data: { userId: signUpData.user.id, ... } })`. `auth.ts` memasang `autoSignIn: false`, jadi setelah sign-up belum ada session; `userId` dikirim di body dan backend tidak memeriksa kepemilikan. Pertahankan hanya kalau backend memang mau menerima `userId` di body (rawan: siapa pun bisa menempel `personal_info` ke userId orang lain).
   - **Perilaku yang dituju**: setelah `signUp.email` sukses, frontend wajib sign-in eksplisit (`authClient.signIn.email` atau `authClient.signIn.username` dengan kredensial form) supaya cookie session ada, baru `POST /api/ktp/personal` tanpa `userId` di body. Endpoint wajib `401` tanpa session dan memakai `session.user.id`. Alternatif yang menghindari login ganda: matikan `autoSignIn: false` di backend (jadi sign-up langsung membuat session) — pilih salah satu, jangan keduanya.
   - Kalau sign-in eksplisit yang dipilih: sign-up sukses tapi sign-in/create gagal → user sudah ada di DB; frontend harus arahkan ke `/login` agar bisa lanjut, bukan mengulang sign-up.
2. Admin verifikasi (`verification-modal-admin.tsx`): `POST /api/ktp/blockchain` → `POST /api/ktp/blockchain/records`.
3. Dashboard user: `GET /api/ktp/personal/:userId`, `GET /api/ktp/cid/:cid`.

## 3. Data model (MySQL, Drizzle)

Tabel yang dipakai kode sekarang:

- `user`, `session`, `account`, `verification` — milik Better Auth; `user` ditambah `username`, `displayUsername`, `role`, `banned`, `banReason`, `banExpires`.
- `personal_info` — `id` (cuid2), `userId` FK cascade, `nik`, `nama_lengkap`, `provinsi`, `kota`, `tempat_lahir`, `tanggal_lahir` (string), `alamat`, `rt_rw`, `kelurahan`, `kecamatan`, `kode_pos`, `jenis_kelamin` (`male|female`), `phone`, `status` (`PENDING|VERIFIED|REJECTED|SUSPENDED`), `isVerified`, `verifiedAt`, `createdAt`, `updatedAt`.
- `blockchain_ktp_records` — `id`, `personalInfoId` FK cascade, `ipfsCid` unique, `ipfsUrl` unique, `blockchainHash`, `txHash` unique, `blockNumber`, `contractRecordId`, `blockchainDate`, `metadata` JSON.

Tabel yang sudah ada di skema + migrasi tapi **belum dipakai kode mana pun**: `admin`,
`third_party_verifier`, `verification_request`, `data_access_request`, `access_log`,
`qr_session`, `system_audit_trail`. Schema ini juga salah referensi (`dataAccessRequest.verifierId`
dan `accessLog.verifierId` menunjuk `verification_request.id`, padahal relasinya ke
`third_party_verifier.id`; `qrSession.verifierId` sama). Bawa ke backend apa adanya dulu, jangan
dipakai sampai relasinya dibetulkan.

Env backend: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `PINATA_JWT`,
`PINATA_GATEWAY`, `RPC_URL` (`http://blockchain:8545` di compose), `PRIVATE_KEY`,
`HASH_STORAGE_ADDRESS` (atau baca `contracts/deployed-addresses.json`), `NIK_HASH_SALT`,
`CORS_ORIGIN` (URL frontend).
Env frontend: `VITE_API_URL`, `VITE_RPC_URL` (publik), `VITE_HASH_STORAGE_ADDRESS`, `VITE_CHAIN_ID`.

## 4. Kontrak dengan `contracts/` (Foundry, `HashStorage.sol`)

- Write on-chain hanya dari backend, satu wallet (`PRIVATE_KEY`). Kontrak mencatat `msg.sender`
  sebagai owner record → wallet backend jadi pemilik semua record, bukan user. Ini konsekuensi
  desain sekarang; kalau nanti owner harus user, frontend perlu wallet connect dan tanda tangan user.
- Baca on-chain langsung dari frontend (tidak lewat backend): `blockchain-trace.tsx` dan
  `data-access-activity.tsx` memanggil `publicClient.getContractEvents` / `watchContractEvent`
  untuk event `HashStored`, `DataRequested`, `DataApproved`, `DataRevoked`. Tetap di frontend,
  cukup `VITE_RPC_URL` + alamat kontrak + ABI. Tidak ada endpoint backend baru untuk ini.
  Kalau RPC hanya bisa diakses dari jaringan internal, baru tambahkan proxy event di backend.
- ABI: `artifacts/HashStorage.json` → `contracts["src/HashStorage.sol:HashStorage"].abi`.
  Sumber kebenaran ABI ada di `contracts/out/...` setelah `forge build`; artifact frontend harus disinkronkan.
- Alamat: `contracts/deployed-addresses.json` dihasilkan `deploy.sh`; kode sekarang mengabaikannya
  dan memakai alamat hardcoded `0x8464135c8F25Da09e49BC8782676a84730C318bC` (berbeda dari file). Samakan ke satu sumber.

## 5. Celah yang ikut terbawa kalau di-port mentah

1. **Private key Anvil hardcoded** di `src/lib/blockchain.ts` dan `deploy.sh`, dan `lib/blockchain.ts`
   di-import komponen client (`blockchain-trace.tsx`, `data-access-activity.tsx`) → key ikut ke bundle client. Wajib pindah ke env backend; file client hanya boleh berisi `publicClient`.
2. `createKtpRecord` menerima `userId` dari body; endpoint harus ambil dari session — pasang `autoSignIn` atau sign-in eksplisit dulu, lihat flow register §2.
3. `getAllDataKtp`, `createBlockchainKtpRecord`, `createBlockchainRecord` tidak mengecek role admin di server.
4. Hash `generateHashBlockchain` = `sha256(cid:timestamp)` tetapi `timestamp` tidak pernah disimpan → `verifyHashBlockchain` tidak bisa dipakai ulang. Simpan timestamp atau hash ulang dari `blockchainDate`.
5. `authClient.baseURL` hardcoded `http://localhost:3000/api/auth` → jadikan `VITE_API_URL`.
6. Session cookie lintas origin: backend dan frontend beda port/domain; perlu `SameSite`/`Secure`/CORS yang cocok. Paling sederhana: satu domain, frontend `/api` di-proxy ke backend.
7. `load-contracts.js` + `VITE_HASH_STORAGE_ADDRESS`/`VITE_CHAIN_ID` tidak dibaca kode mana pun.
