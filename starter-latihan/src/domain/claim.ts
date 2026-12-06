import { z } from 'zod';

// Tipe ini mensimulasikan hasil generate dari kontrak OpenAPI backend.
export const CLAIM_STATUSES = [
  'FNOL_DRAFT',
  'COVERAGE_VERIFICATION',
  'PENDING_AUTHORITY',
  'SETTLEMENT_APPROVED',
  'SETTLED',
  'DECLINED',
] as const;
export type ClaimStatus = (typeof CLAIM_STATUSES)[number];

export const CLAIM_ACTIONS = ['GRANT_AUTHORITY', 'REFER_BACK', 'DECLINE'] as const;
export type ClaimAction = (typeof CLAIM_ACTIONS)[number];

export const ClaimDetailSchema = z.object({
  id: z.string(),
  claimNumber: z.string(),
  policyNumber: z.string(),
  insuredName: z.string(),
  status: z.enum(CLAIM_STATUSES),
  version: z.number().int(),
  settlementAmount: z.string().regex(/^\d+$/).nullable(),
  lossDate: z.string(),
  allowedActions: z.array(z.enum(CLAIM_ACTIONS)),
  updatedBy: z.string(),
});
export type ClaimDetail = z.infer<typeof ClaimDetailSchema>;

export type ClaimSummary = Pick<ClaimDetail, 'id' | 'claimNumber' | 'policyNumber' | 'insuredName' | 'status'>;

export interface PolicyRow {
  id: string;
  policyNumber: string;
  holderName: string;
}

export interface ClaimDocument {
  id: string;
  name: string;
}

export interface TimelineEvent {
  id: string;
  at: string;
  description: string;
  actor: { name: string } | null;
}

export const DECLINE_REASONS = [
  { value: 'NOT_COVERED', label: 'Tidak dijamin polis' },
  { value: 'LATE_REPORT', label: 'Dilaporkan terlambat' },
  { value: 'FRAUD_SUSPECTED', label: 'Indikasi kecurangan' },
] as const;

export const STATUS_LABEL: Record<ClaimStatus, string> = {
  FNOL_DRAFT: 'Draft FNOL',
  COVERAGE_VERIFICATION: 'Verifikasi coverage',
  PENDING_AUTHORITY: 'Menunggu authority',
  SETTLEMENT_APPROVED: 'Settlement disetujui',
  SETTLED: 'Selesai dibayar',
  DECLINED: 'Ditolak',
};
