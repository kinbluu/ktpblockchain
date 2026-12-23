import { createHash } from "node:crypto"
import { env } from "../env.ts"

export const generateHashBlockchain = (
  cid: string,
  timestamp: string | number = Date.now(),
): string => {
  return createHash("sha256").update(`${cid}:${timestamp}`).digest("hex")
}

export const verifyHashBlockchain = (
  cid: string,
  hashBlockchain: string,
  timestamp: string | number,
): boolean => {
  return generateHashBlockchain(cid, timestamp) === hashBlockchain
}

export const generateShortHash = (input: string): string => {
  return createHash("sha256").update(input).digest("hex")
}

export const hashNik = (nik: string): string => {
  return createHash("sha256").update(`${nik}:${env.NIK_HASH_SALT}`).digest("hex")
}
