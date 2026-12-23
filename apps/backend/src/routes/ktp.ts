import { createError, created, ok, route, type AppContext } from "@hyper/core"
import { effectRoute } from "@hyper/effect"
import { Schema } from "effect"
import { requireSession } from "../effect/auth.ts"
import { KtpEffect } from "../effect/ktp.ts"
import { isAdminRole } from "../lib/roles.ts"
import {
  BlockchainRecordSchema,
  PersonalInfoSchema,
} from "../schemas/ktp.ts"

async function requireAdmin(ctx: AppContext) {
  const session = await ctx.auth.require()
  if (!isAdminRole(session.user.role)) {
    throw createError({
      status: 403,
      code: "forbidden",
      message: "Akses khusus admin.",
    })
  }
  return session
}

export const createPersonal = route
  .post("/api/ktp/personal")
  .body(PersonalInfoSchema)
  .handle(async ({ body, ctx }) => {
    const { user } = await ctx.auth.require()
    return created(await ctx.ktpService.createPersonal(user.id, body))
  })

export const createBlockchainKtpRecord = route
  .post("/api/ktp/blockchain")
  .body(PersonalInfoSchema)
  .handle(async ({ body, ctx }) => {
    await requireAdmin(ctx)
    return ok(await ctx.ktpService.createBlockchain(body))
  })

export const createBlockchainRecord = route
  .post("/api/ktp/blockchain/records")
  .body(BlockchainRecordSchema)
  .handle(async ({ body, ctx }) => {
    await requireAdmin(ctx)
    return created(await ctx.ktpService.saveBlockchainRecord(body))
  })

export const getKtpRecord = route
  .get("/api/ktp/personal/:userId")
  .handle(async ({ params, ctx }) => {
    const { user } = await ctx.auth.require()
    const isSelf = params.userId === user.id

    if (!isSelf && !isAdminRole(user.role)) {
      throw createError({
        status: 403,
        code: "forbidden",
        message: "Anda tidak boleh mengakses data KTP pengguna lain.",
      })
    }

    return ok(await ctx.ktpService.getByUserId(params.userId))
  })

export const getAllDataKtp = route
  .get("/api/ktp/personal")
  .handle(async ({ ctx }) => {
    await requireAdmin(ctx)
    return ok(await ctx.ktpService.getAll())
  })

export const getCidData = effectRoute
  .get("/api/ktp/cid/:cid")
  .params(Schema.Struct({ cid: Schema.NonEmptyString }))
  .use(requireSession)
  .require<KtpEffect>()
  .handle(function* ({ params }) {
    const ktp = yield* KtpEffect
    return ok(yield* ktp.getCidData(params.cid))
  })
