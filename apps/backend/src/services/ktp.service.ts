import { createError } from "@hyper/core"
import { createId } from "@paralleldrive/cuid2"
import { eq } from "drizzle-orm"
import type { Database } from "../db/index.ts"
import {
  blockchain_ktp_records,
  personal_info,
  type PersonalInfoRow,
} from "../db/schema/auth-schema.ts"
import { generateHashBlockchain } from "../lib/encryption.ts"
import type {
  BlockchainRecordInput,
  Metadata,
  PersonalInfo,
} from "../schemas/ktp.ts"
import type { BlockchainService } from "./blockchain.service.ts"
import type { IpfsService } from "./ipfs.service.ts"

export interface BlockchainKtpResult {
  ipfsCid: string
  ipfsUrl: string
  txHash: string
  blockNumber: string
  generateHash: string
  blockchainDate: Date
  metadata: Metadata
  contractRecordId: string
}

export interface KtpService {
  createPersonal(userId: string, data: PersonalInfo): Promise<{ id: string }>
  createBlockchain(data: PersonalInfo): Promise<BlockchainKtpResult>
  saveBlockchainRecord(input: BlockchainRecordInput): Promise<{ id: string }>
  getByUserId(userId: string): Promise<PersonalInfoRow>
  getAll(): Promise<PersonalInfoRow[]>
  getCidData(cid: string): Promise<unknown>
}

export function createKtpService(deps: {
  db: Database
  ipfs: IpfsService
  blockchain: BlockchainService
}): KtpService {
  return {
    async createPersonal(userId, data) {
      const existing = await deps.db
        .select({ id: personal_info.id })
        .from(personal_info)
        .where(eq(personal_info.nik, data.nik))
        .limit(1)

      if (existing.length > 0) {
        throw createError({
          status: 409,
          code: "ktp_duplicate_nik",
          message: "Data ktp sudah ada!",
        })
      }

      const id = createId()
      await deps.db.insert(personal_info).values({
        id,
        userId,
        ...data,
        status: "PENDING",
        isVerified: false,
      })

      return { id }
    },

    async createBlockchain(data) {
      const { cid, url } = await deps.ipfs.uploadKtpData(data)

      const metadata: Metadata = {
        id: "E-KTP",
        nik: data.nik,
        fullName: data.nama_lengkap,
        province: data.provinsi,
        city: data.kota,
      }

      const stored = await deps.blockchain.storeHash(cid, JSON.stringify(metadata))
      const generateHash = generateHashBlockchain(cid, stored.blockchainDate.getTime())

      return {
        ipfsCid: cid,
        ipfsUrl: url,
        txHash: stored.txHash,
        blockNumber: stored.blockNumber,
        generateHash,
        blockchainDate: stored.blockchainDate,
        metadata,
        contractRecordId: stored.contractRecordId,
      }
    },

    async saveBlockchainRecord(input) {
      const id = createId()

      await deps.db.transaction(async (tx) => {
        await tx.insert(blockchain_ktp_records).values({
          id,
          personalInfoId: input.personalId,
          contractRecordId: input.contractRecordId,
          ipfsCid: input.ipfsCid,
          ipfsUrl: input.ipfsUrl,
          txHash: input.txHash,
          blockNumber: input.blockNumber,
          blockchainDate: input.blockchainDate,
          metadata: input.metadata,
          blockchainHash: input.generateHash,
        })

        await tx
          .update(personal_info)
          .set({
            status: "VERIFIED",
            isVerified: true,
            verifiedAt: new Date(),
          })
          .where(eq(personal_info.id, input.personalId))
      })

      return { id }
    },

    async getByUserId(userId) {
      const [record] = await deps.db
        .select()
        .from(personal_info)
        .where(eq(personal_info.userId, userId))
        .limit(1)

      if (!record) {
        throw createError({
          status: 404,
          code: "ktp_not_found",
          message: "Data ktp tidak ada ditemukan!",
        })
      }

      return record
    },

    async getAll() {
      return deps.db.select().from(personal_info)
    },

    getCidData(cid) {
      return deps.ipfs.getCidData(cid)
    },
  }
}
