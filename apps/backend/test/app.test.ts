import { describe, expect, test } from "bun:test"
import { createError } from "@hyper/core"
import { RequestAuth } from "@hyper/auth"
import app from "../src/app.ts"
import type { AppSession } from "../src/context.ts"
import type { PersonalInfoRow } from "../src/db/schema/auth-schema.ts"
import type { KtpService } from "../src/services/ktp.service.ts"

const personalRow = {
  id: "ktp-1",
  userId: "user-1",
  nik: "3201010101010001",
} as PersonalInfoRow

const validPersonal = {
  nik: "3201010101010001",
  nama_lengkap: "Budi Santoso",
  tempat_lahir: "Jakarta",
  tanggal_lahir: "1990-01-01",
  jenis_kelamin: "male",
  alamat: "Jl. Merdeka No. 1 Jakarta",
  rt_rw: "001/002",
  kelurahan: "Menteng",
  kecamatan: "Menteng",
  kota: "Jakarta",
  provinsi: "DKI Jakarta",
  kode_pos: "10110",
  phone: "081234567890",
}

const validRecord = {
  personalId: "ktp-1",
  contractRecordId: "7",
  ipfsCid: "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi",
  ipfsUrl: "https://gateway.example.test/ipfs/bafy",
  txHash: `0x${"aa".repeat(32)}`,
  blockNumber: "12",
  generateHash: "hash",
  blockchainDate: "2026-01-01T00:00:00.000Z",
  metadata: {
    id: "E-KTP",
    nik: validPersonal.nik,
    fullName: validPersonal.nama_lengkap,
    province: validPersonal.provinsi,
    city: validPersonal.kota,
  },
}

function sessionFor(id: string, role?: string): AppSession {
  return { user: { id, role }, session: { id: "session-1" } }
}

function fakeService(calls: { name: string; args: unknown[] }[]): KtpService {
  return {
    async createPersonal(userId, data) {
      calls.push({ name: "createPersonal", args: [userId, data] })
      return { id: "ktp-1" }
    },
    async createBlockchain(data) {
      calls.push({ name: "createBlockchain", args: [data] })
      return {
        ipfsCid: "bafy",
        ipfsUrl: "https://gateway.example.test/ipfs/bafy",
        txHash: validRecord.txHash,
        blockNumber: "12",
        generateHash: "hash",
        blockchainDate: new Date("2026-01-01T00:00:00.000Z"),
        metadata: validRecord.metadata,
        contractRecordId: "7",
      }
    },
    async saveBlockchainRecord(input) {
      calls.push({ name: "saveBlockchainRecord", args: [input] })
      return { id: "rec-1" }
    },
    async getByUserId(userId) {
      calls.push({ name: "getByUserId", args: [userId] })
      return personalRow
    },
    async getAll() {
      calls.push({ name: "getAll", args: [] })
      return [personalRow]
    },
    async getCidData(cid) {
      calls.push({ name: "getCidData", args: [cid] })
      return { id: "E-KTP", nik: validPersonal.nik }
    },
  }
}

function buildApp(options: {
  session?: AppSession | null
  service?: (calls: { name: string; args: unknown[] }[]) => KtpService
} = {}) {
  const calls: { name: string; args: unknown[] }[] = []
  const service = options.service ? options.service(calls) : fakeService(calls)
  const session = options.session ?? null

  return {
    calls,
    app: app.build().test({
      derive: ({ req }) => ({
        auth: new RequestAuth<AppSession>(
          { key: {}, lookup: () => session },
          req,
        ),
      }),
      decorate: () => ({ ktpService: service }),
    }),
  }
}

function jsonRequest(
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {},
) {
  return new Request(`http://localhost${path}`, {
    method,
    headers: { "content-type": "application/json", ...headers },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  })
}

describe("app", () => {
  test("GET /health returns ok and CORS headers for allowed origin", async () => {
    const { app } = buildApp()
    const res = await app.fetch(
      new Request("http://localhost/health", {
        headers: { origin: "http://localhost:3000" },
      }),
    )
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true })
    expect(res.headers.get("access-control-allow-origin")).toBe("http://localhost:3000")
    expect(res.headers.get("access-control-allow-credentials")).toBe("true")
  })

  test("preflight allows configured origin and credentials", async () => {
    const { app } = buildApp()
    const res = await app.fetch(
      new Request("http://localhost/api/ktp/personal", {
        method: "OPTIONS",
        headers: {
          origin: "http://localhost:3000",
          "access-control-request-method": "POST",
        },
      }),
    )
    expect(res.status).toBe(204)
    expect(res.headers.get("access-control-allow-origin")).toBe("http://localhost:3000")
    expect(res.headers.get("access-control-allow-credentials")).toBe("true")
  })

  test("GET /api/auth/get-session is mounted and returns null signed out", async () => {
    const { app } = buildApp()
    const res = await app.fetch(new Request("http://localhost/api/auth/get-session"))
    expect(res.status).toBe(200)
    expect(await res.json()).toBeNull()
  })
})

describe("POST /api/ktp/personal", () => {
  test("requires a session", async () => {
    const { app } = buildApp()
    const res = await app.fetch(jsonRequest("POST", "/api/ktp/personal", validPersonal))
    expect(res.status).toBe(401)
  })

  test("uses session user id and ignores userId from body", async () => {
    const { app, calls } = buildApp({ session: sessionFor("session-user") })
    const res = await app.fetch(
      jsonRequest("POST", "/api/ktp/personal", {
        userId: "attacker",
        ...validPersonal,
      }),
    )

    expect(res.status).toBe(201)
    expect(await res.json()).toEqual({ id: "ktp-1" })

    const call = calls.find((entry) => entry.name === "createPersonal")
    expect(call?.args[0]).toBe("session-user")
    expect(call?.args[1]).not.toHaveProperty("userId")
    expect(call?.args[1]).toMatchObject({ phone: "+6281234567890" })
  })

  test("rejects invalid personal info", async () => {
    const { app, calls } = buildApp({ session: sessionFor("session-user") })
    const res = await app.fetch(
      jsonRequest("POST", "/api/ktp/personal", {
        ...validPersonal,
        nik: "12345",
      }),
    )

    expect(res.status).toBe(400)
    expect(calls).toHaveLength(0)
  })

  test("returns 409 when the service reports duplicate NIK", async () => {
    const { app } = buildApp({
      session: sessionFor("session-user"),
      service: (calls) => ({
        ...fakeService(calls),
        async createPersonal() {
          throw createError({
            status: 409,
            code: "ktp_duplicate_nik",
            message: "Data ktp sudah ada!",
          })
        },
      }),
    })
    const res = await app.fetch(jsonRequest("POST", "/api/ktp/personal", validPersonal))
    expect(res.status).toBe(409)
    expect(await res.json()).toMatchObject({
      error: { code: "ktp_duplicate_nik" },
    })
  })
})

describe("POST /api/ktp/blockchain", () => {
  test("requires admin role", async () => {
    const { app } = buildApp({ session: sessionFor("user-1", "user") })
    const res = await app.fetch(jsonRequest("POST", "/api/ktp/blockchain", validPersonal))
    expect(res.status).toBe(403)
  })

  test("admin records metadata via service", async () => {
    const { app, calls } = buildApp({ session: sessionFor("admin-1", "admin") })
    const res = await app.fetch(jsonRequest("POST", "/api/ktp/blockchain", validPersonal))
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({
      ipfsCid: "bafy",
      contractRecordId: "7",
      metadata: validRecord.metadata,
    })
    expect(calls.map((call) => call.name)).toContain("createBlockchain")
  })
})

describe("POST /api/ktp/blockchain/records", () => {
  test("requires admin role", async () => {
    const { app } = buildApp({ session: sessionFor("user-1", "user") })
    const res = await app.fetch(
      jsonRequest("POST", "/api/ktp/blockchain/records", validRecord),
    )
    expect(res.status).toBe(403)
  })

  test("admin saves record with parsed date", async () => {
    const { app, calls } = buildApp({ session: sessionFor("admin-1", "admin") })
    const res = await app.fetch(
      jsonRequest("POST", "/api/ktp/blockchain/records", validRecord),
    )
    expect(res.status).toBe(201)
    expect(await res.json()).toEqual({ id: "rec-1" })

    const call = calls.find((entry) => entry.name === "saveBlockchainRecord")
    expect(call?.args[0]).toMatchObject({
      personalId: "ktp-1",
      blockchainDate: expect.any(Date),
    })
  })

  test("rejects invalid blockchain date", async () => {
    const { app, calls } = buildApp({ session: sessionFor("admin-1", "admin") })
    const res = await app.fetch(
      jsonRequest("POST", "/api/ktp/blockchain/records", {
        ...validRecord,
        blockchainDate: "not-a-date",
      }),
    )
    expect(res.status).toBe(400)
    expect(calls).toHaveLength(0)
  })
})

describe("GET /api/ktp/personal", () => {
  test("requires a session", async () => {
    const { app } = buildApp()
    const res = await app.fetch(new Request("http://localhost/api/ktp/personal/user-1"))
    expect(res.status).toBe(401)
  })

  test("owner can read own record", async () => {
    const { app } = buildApp({ session: sessionFor("user-1") })
    const res = await app.fetch(new Request("http://localhost/api/ktp/personal/user-1"))
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({ id: "ktp-1", userId: "user-1" })
  })

  test("other user cannot read someone else's record", async () => {
    const { app } = buildApp({ session: sessionFor("user-2") })
    const res = await app.fetch(new Request("http://localhost/api/ktp/personal/user-1"))
    expect(res.status).toBe(403)
  })

  test("admin can read another user's record", async () => {
    const { app } = buildApp({ session: sessionFor("admin-1", "admin") })
    const res = await app.fetch(new Request("http://localhost/api/ktp/personal/user-1"))
    expect(res.status).toBe(200)
  })

  test("returns 404 when record does not exist", async () => {
    const { app } = buildApp({
      session: sessionFor("user-1"),
      service: (calls) => ({
        ...fakeService(calls),
        async getByUserId() {
          throw createError({ status: 404, code: "ktp_not_found", message: "Data ktp tidak ada ditemukan!" })
        },
      }),
    })
    const res = await app.fetch(new Request("http://localhost/api/ktp/personal/user-1"))
    expect(res.status).toBe(404)
  })

  test("list requires admin role", async () => {
    const nonAdmin = buildApp({ session: sessionFor("user-1", "user") })
    const denied = await nonAdmin.app.fetch(new Request("http://localhost/api/ktp/personal"))
    expect(denied.status).toBe(403)

    const admin = buildApp({ session: sessionFor("admin-1", "super_admin") })
    const allowed = await admin.app.fetch(new Request("http://localhost/api/ktp/personal"))
    expect(allowed.status).toBe(200)
    expect(await allowed.json()).toMatchObject([{ id: "ktp-1" }])
  })
})

describe("GET /api/ktp/cid/:cid", () => {
  test("requires a session", async () => {
    const { app } = buildApp()
    const res = await app.fetch(new Request("http://localhost/api/ktp/cid/bafy"))
    expect(res.status).toBe(401)
  })

  test("returns parsed CID data", async () => {
    const { app, calls } = buildApp({ session: sessionFor("user-1") })
    const res = await app.fetch(new Request("http://localhost/api/ktp/cid/bafy"))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ id: "E-KTP", nik: validPersonal.nik })
    expect(calls.find((call) => call.name === "getCidData")?.args[0]).toBe("bafy")
  })

  test("maps a missing CID to the typed Effect 404 error", async () => {
    const { app } = buildApp({
      session: sessionFor("user-1"),
      service: (calls) => ({
        ...fakeService(calls),
        async getCidData() {
          throw createError({
            status: 404,
            code: "cid_not_found",
            message: "Data tidak ditemukan!",
          })
        },
      }),
    })
    const res = await app.fetch(new Request("http://localhost/api/ktp/cid/missing"))
    expect(res.status).toBe(404)
    expect(await res.json()).toMatchObject({
      error: {
        status: 404,
        code: "cid_not_found",
        message: "Data tidak ditemukan!",
      },
    })
  })
})
