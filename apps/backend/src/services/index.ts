import { db } from "../db/index.ts"
import { env } from "../env.ts"
import {
  HASH_STORAGE_ADDRESS,
  publicClient,
  storageContractAbi,
  walletClient,
} from "../lib/blockchain.ts"
import { pinata } from "../lib/pinata.ts"
import { createBlockchainService } from "./blockchain.service.ts"
import { createIpfsService } from "./ipfs.service.ts"
import { createKtpService } from "./ktp.service.ts"

export function createServices() {
  const ipfs = createIpfsService({
    pinata,
    gateway: env.PINATA_GATEWAY,
  })

  const blockchain = createBlockchainService({
    publicClient,
    walletClient,
    address: HASH_STORAGE_ADDRESS,
    abi: storageContractAbi,
  })

  const ktpService = createKtpService({ db, ipfs, blockchain })

  return { db, ktpService }
}
