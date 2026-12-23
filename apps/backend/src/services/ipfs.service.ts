import { createError } from "@hyper/core"
import type { PinataSDK } from "pinata"
import type { PersonalInfo } from "../schemas/ktp.ts"

export interface IpfsService {
  uploadKtpData(data: PersonalInfo): Promise<{ cid: string; url: string }>
  getCidData(cid: string): Promise<unknown>
}

export function createIpfsService(deps: {
  pinata: PinataSDK
  gateway: string
}): IpfsService {
  return {
    async uploadKtpData(data) {
      const result = await deps.pinata.upload.private.json(data, {
        metadata: { name: "metadata-ktp" },
      })

      return {
        cid: result.cid,
        url: `https://${deps.gateway}/ipfs/${result.cid}`,
      }
    },

    async getCidData(cid) {
      const { data, contentType } = await deps.pinata.gateways.private.get(cid)

      if (!data) {
        throw createError({
          status: 404,
          code: "cid_not_found",
          message: "Data tidak ditemukan!",
        })
      }

      if (contentType?.includes("application/json") || typeof data === "object") {
        if (data instanceof Blob) {
          return JSON.parse(await data.text())
        }
        return JSON.parse(JSON.stringify(data))
      }

      if (typeof data === "string") {
        return { cid_data: data }
      }

      return { cid_data: null }
    },
  }
}
