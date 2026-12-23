import { eq } from "drizzle-orm"
import { auth } from "../lib/auth.ts"
import { db } from "./index.ts"
import { user } from "./schema/auth-schema.ts"

async function seed() {
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  const name = process.env.SEED_ADMIN_NAME ?? "Admin"
  const username = process.env.SEED_ADMIN_USERNAME ?? email?.split("@")[0]

  if (!email || !password || !username) {
    throw new Error(
      "Set SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, and SEED_ADMIN_USERNAME before seeding.",
    )
  }

  const existing = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email))
    .limit(1)

  if (existing.length > 0) {
    console.log(`Admin ${email} already exists. Skipping.`)
    return
  }

  const created = await auth.api.signUpEmail({
    body: {
      email,
      password,
      name,
      username,
      displayUsername: username,
    },
  })

  if (!created.user) {
    throw new Error("Failed to create admin via Better Auth")
  }

  await db.update(user).set({ role: "admin" }).where(eq(user.id, created.user.id))
  console.log(`Admin ${email} created (username: ${username}).`)
}

try {
  await seed()
} catch (error) {
  console.error("Seed failed:", error instanceof Error ? error.message : error)
  process.exitCode = 1
} finally {
  await db[Symbol.asyncDispose]()
}
