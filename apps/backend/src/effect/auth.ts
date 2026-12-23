import { effectProvide, TaggedHttpError } from "@hyper/effect"
import { Context, Effect } from "effect"
import type { AppSession } from "../context.ts"

export class Unauthenticated extends TaggedHttpError("Unauthenticated", {
  status: 401,
  code: "unauthenticated",
  message: "Sign in to continue.",
}) {}

export interface CurrentSession {
  readonly _tag: "app/CurrentSession"
}

export const CurrentSession = Context.Service<CurrentSession, AppSession>("app/CurrentSession")

export const requireSession = effectProvide(CurrentSession, function* ({ ctx }) {
  return yield* Effect.tryPromise({
    try: () => ctx.auth.require(),
    catch: () => new Unauthenticated({}),
  })
})
