import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { createPublicClient, createWalletClient, http, type Abi, type Hex } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { foundry } from "viem/chains"
import { env } from "../env.ts"
import abiArtifact from "./abi/HashStorage.json"

export const storageContractAbi = abiArtifact.contracts[
  "src/HashStorage.sol:HashStorage"
].abi as Abi

function resolveHashStorageAddress(): Hex {
  if (env.HASH_STORAGE_ADDRESS) return env.HASH_STORAGE_ADDRESS as Hex

  const file = resolve(import.meta.dir, "../../../../contracts/deployed-addresses.json")
  const parsed = JSON.parse(readFileSync(file, "utf8")) as { HashStorage?: unknown }
  const address = parsed.HashStorage

  if (typeof address !== "string" || !/^0x[0-9a-fA-F]{40}$/.test(address)) {
    throw new Error(
      `HashStorage address is missing. Set HASH_STORAGE_ADDRESS or deploy contracts (${file}).`,
    )
  }

  return address as Hex
}

export const HASH_STORAGE_ADDRESS = resolveHashStorageAddress()

export const publicClient = createPublicClient({
  chain: foundry,
  transport: http(env.RPC_URL),
})

export const walletClient = createWalletClient({
  chain: foundry,
  transport: http(env.RPC_URL),
  account: privateKeyToAccount(env.PRIVATE_KEY as Hex),
})
