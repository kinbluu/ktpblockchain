import * as v from "valibot"

export const PersonalInfoSchema = v.object({
  nik: v.pipe(v.string(), v.regex(/^\d{16}$/)),
  nama_lengkap: v.pipe(
    v.string(),
    v.minLength(5),
    v.maxLength(255),
    v.regex(/^[a-zA-Z\s.'-]+$/),
  ),
  tempat_lahir: v.pipe(v.string(), v.minLength(4), v.maxLength(200)),
  tanggal_lahir: v.pipe(v.string(), v.isoDate()),
  jenis_kelamin: v.picklist(["male", "female"]),
  alamat: v.pipe(v.string(), v.minLength(10), v.maxLength(500)),
  rt_rw: v.pipe(v.string(), v.regex(/^\d{3}\/\d{3}$/)),
  kelurahan: v.pipe(v.string(), v.minLength(2), v.maxLength(100)),
  kecamatan: v.pipe(v.string(), v.minLength(2), v.maxLength(100)),
  kota: v.pipe(v.string(), v.minLength(2), v.maxLength(100)),
  provinsi: v.pipe(v.string(), v.minLength(2), v.maxLength(100)),
  kode_pos: v.pipe(v.string(), v.regex(/^\d{5}$/)),
  phone: v.pipe(
    v.string(),
    v.maxLength(13),
    v.regex(/^(\+62|62|0)8[1-9][0-9]{6,9}$/),
    v.transform((value) => {
      const cleaned = value.replace(/[\s-]/g, "")
      if (cleaned.startsWith("0")) return `+62${cleaned.slice(1)}`
      if (cleaned.startsWith("62")) return `+${cleaned}`
      return cleaned
    }),
  ),
})

export const MetadataSchema = v.object({
  id: v.string(),
  nik: v.string(),
  fullName: v.string(),
  province: v.string(),
  city: v.string(),
})

export const BlockchainRecordSchema = v.object({
  personalId: v.string(),
  contractRecordId: v.string(),
  ipfsCid: v.string(),
  ipfsUrl: v.string(),
  txHash: v.string(),
  blockNumber: v.string(),
  generateHash: v.string(),
  blockchainDate: v.pipe(
    v.string(),
    v.isoTimestamp(),
    v.transform((value) => new Date(value)),
  ),
  metadata: MetadataSchema,
})

export type PersonalInfo = v.InferOutput<typeof PersonalInfoSchema>
export type Metadata = v.InferOutput<typeof MetadataSchema>
export type BlockchainRecordInput = v.InferOutput<typeof BlockchainRecordSchema>
