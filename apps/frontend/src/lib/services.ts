import z from 'zod';
import { apiFetch } from './api';
import { PersonalInfoSchema } from '@/features/auth/types/register-schema';

export const KtpRecordSchema = PersonalInfoSchema.extend({
  id: z.string(),
  userId: z.string().optional(),
  status: z.string(),
  isVerified: z.boolean(),
  verifiedAt: z.coerce.date().nullable().optional(),
  createdAt: z.string().optional(),
  metadata: z.unknown().optional(),
  txHash: z.string().optional(),
  blockchainDate: z.string().optional(),
  ipfsCid: z.string().optional(),
  ipfsUrl: z.string().optional(),
  blockchainHash: z.string().optional(),
  contractRecordId: z.string().optional(),
  blockNumber: z.string().nullable().optional(),
});
export type KtpRecord = z.infer<typeof KtpRecordSchema>;

const IdSchema = z.object({ id: z.string() });

const BlockchainKtpResultSchema = z.object({
  ipfsCid: z.string(),
  ipfsUrl: z.string(),
  generateHash: z.string(),
  txHash: z.string(),
  contractRecordId: z.string(),
  blockNumber: z.string(),
  metadata: z.unknown(),
  blockchainDate: z.union([z.string(), z.coerce.date()]),
});
export type BlockchainKtpResult = z.infer<typeof BlockchainKtpResultSchema>;

export async function createKtpRecord(data: unknown) {
  return IdSchema.parse(
    await apiFetch<unknown>('/api/ktp/personal', { method: 'POST', body: JSON.stringify(data) }),
  );
}

export async function createBlockchainKtpRecord(data: unknown) {
  return BlockchainKtpResultSchema.parse(
    await apiFetch<unknown>('/api/ktp/blockchain', { method: 'POST', body: JSON.stringify(data) }),
  );
}

export async function createBlockchainRecord(data: Record<string, unknown>) {
  return z.array(IdSchema).parse(
    await apiFetch<unknown>('/api/ktp/blockchain/records', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  );
}

export async function getKtpRecord(userId: string): Promise<KtpRecord> {
  return KtpRecordSchema.parse(
    await apiFetch<unknown>(`/api/ktp/personal/${encodeURIComponent(userId)}`),
  );
}

export async function getAllDataKtp(): Promise<KtpRecord[]> {
  return z.array(KtpRecordSchema).parse(await apiFetch<unknown>('/api/ktp/personal'));
}

export async function getCidData(ipfsCid: string): Promise<unknown> {
  return apiFetch<unknown>(`/api/ktp/cid/${encodeURIComponent(ipfsCid)}`);
}
