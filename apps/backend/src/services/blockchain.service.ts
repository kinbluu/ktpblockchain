import { createError } from "@hyper/core"
import {
  decodeEventLog,
  type Abi,
  type Account,
  type Chain,
  type Hex,
  type HttpTransport,
  type PublicClient,
  type WalletClient,
} from "viem"

export interface StoredBlockchainHash {
  txHash: Hex
  blockNumber: string
  blockchainDate: Date
  contractRecordId: string
}

export interface BlockchainService {
  storeHash(cid: string, metadataString: string): Promise<StoredBlockchainHash>
}

export function createBlockchainService(deps: {
  publicClient: PublicClient<HttpTransport, Chain>
  walletClient: WalletClient<HttpTransport, Chain, Account>
  address: Hex
  abi: Abi
}): BlockchainService {
  return {
    async storeHash(cid, metadataString) {
      const txHash = await deps.walletClient.writeContract({
        address: deps.address,
        abi: deps.abi,
        functionName: "storeHash",
        args: [cid, metadataString],
      })

      const receipt = await deps.publicClient.waitForTransactionReceipt({ hash: txHash })
      const block = await deps.publicClient.getBlock({ blockNumber: receipt.blockNumber })
      const blockchainDate = new Date(Number(block.timestamp) * 1000)

      let contractRecordId: string | undefined

      for (const log of receipt.logs) {
        if (log.address.toLowerCase() !== deps.address.toLowerCase()) continue

        try {
          const decoded = decodeEventLog({
            abi: deps.abi,
            data: log.data,
            topics: log.topics,
          })

          if (decoded.eventName === "HashStored") {
            const args: unknown = decoded.args
            if (args && typeof args === "object" && "id" in args) {
              const id = args.id
              if (typeof id === "bigint" || typeof id === "string") {
                contractRecordId = id.toString()
                break
              }
            }
          }
        } catch {
          continue
        }
      }

      if (!contractRecordId) {
        throw createError({
          status: 502,
          code: "blockchain_event_missing",
          message: `Gagal menemukan ID. Pastikan ABI mengandung 'event HashStored'. Tx: ${txHash}`,
        })
      }

      return {
        txHash,
        blockNumber: receipt.blockNumber.toString(),
        blockchainDate,
        contractRecordId,
      }
    },
  }
}
