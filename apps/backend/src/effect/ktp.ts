import { asHyperError, type HyperError } from "@hyper/core"
import { HyperContext, TaggedHttpError } from "@hyper/effect"
import { Context, Effect, Layer } from "effect"

export class CidNotFound extends TaggedHttpError("CidNotFound", {
  status: 404,
  code: "cid_not_found",
  message: "Data tidak ditemukan!",
  why: "No IPFS metadata exists for the requested CID.",
  fix: "Verify the CID and try again.",
})<{ readonly cid: string }> {}

export class KtpEffect extends Context.Service<KtpEffect>()("app/KtpEffect", {
  make: Effect.succeed({
    getCidData: Effect.fn("KtpEffect.getCidData")(function* (cid: string) {
      const ctx = yield* HyperContext
      return yield* Effect.tryPromise({
        try: () => ctx.ktpService.getCidData(cid),
        catch: (cause): CidNotFound | HyperError => {
          const error = asHyperError(cause)
          return error.status === 404 ? new CidNotFound({ cid }) : error
        },
      })
    }),
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
