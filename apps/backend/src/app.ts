import { ok } from "@hyper/core"
import { betterAuth } from "@hyper/better-auth"
import { cors } from "@hyper/cors"
import { hyperEffect } from "@hyper/effect"
import { hyperEnv } from "@hyper/env"
import { log } from "@hyper/log"
import { KtpEffect } from "./effect/ktp.ts"
import { env } from "./env.ts"
import { auth } from "./lib/auth.ts"
import * as ktpRoutes from "./routes/ktp.ts"
import { createServices } from "./services/index.ts"

export default hyperEffect({ port: env.PORT })
  .env(hyperEnv(env))
  .use(log({ service: "backend" }))
  .use(cors({ origin: env.CORS_ORIGIN, credentials: true }))
  .decorate(() => createServices())
  .use(betterAuth(auth))
  .get("/health", () => ok({ ok: true }))
  .use(ktpRoutes)
  .provide(KtpEffect.layer)
