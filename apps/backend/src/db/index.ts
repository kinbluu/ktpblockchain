import { drizzle } from "drizzle-orm/mysql2"
import mysql from "mysql2/promise"
import { env } from "../env.ts"

export function createDatabase(url: string) {
  const pool = mysql.createPool(url)
  const db = drizzle(pool)
  return Object.assign(db, {
    async [Symbol.asyncDispose]() {
      await pool.end()
    },
  })
}

export const db = createDatabase(env.DATABASE_URL)
export type Database = typeof db
