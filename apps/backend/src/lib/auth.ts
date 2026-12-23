import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { admin, username } from "better-auth/plugins"
import { db } from "../db/index.ts"
import { authTables } from "../db/schema/auth-schema.ts"
import { env } from "../env.ts"

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "mysql",
    schema: authTables,
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    autoSignIn: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  plugins: [username(), admin()],
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: [...env.CORS_ORIGIN],
})
