import { createEnv, e, secret } from "@hyper/env"

export const env = createEnv({
  server: {
    PORT: e.port({ default: 3001 }),
    DATABASE_URL: secret(e.url({ protocols: ["mysql"] })),
    BETTER_AUTH_SECRET: secret(e.string({ minLength: 32 })),
    BETTER_AUTH_URL: e.url({ protocols: ["http", "https"] }),
    PINATA_JWT: secret(e.string({ minLength: 1 })),
    PINATA_GATEWAY: e.string({ minLength: 1 }),
    RPC_URL: e.url({ protocols: ["http", "https"] }),
    PRIVATE_KEY: secret(e.string({ pattern: /^0x[0-9a-fA-F]{64}$/ })),
    HASH_STORAGE_ADDRESS: e.string({ pattern: /^0x[0-9a-fA-F]{40}$/, optional: true }),
    NIK_HASH_SALT: secret(e.string({ minLength: 1 })),
    CORS_ORIGIN: e.csv({ minItems: 1 }),
  },
})

for (const origin of env.CORS_ORIGIN) {
  let parsed: URL
  try {
    parsed = new URL(origin)
  } catch {
    throw new Error(`Invalid CORS_ORIGIN entry: "${origin}" is not a URL.`)
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`Invalid CORS_ORIGIN entry: "${origin}" must use http or https.`)
  }
}
