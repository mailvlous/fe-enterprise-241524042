import { CLAIM_STATUSES, type ClaimDetail, type ClaimSummary, type PolicyRow } from '@/domain/claim';

export function claimFixture(overrides: Partial<ClaimDetail> = {}): ClaimDetail {
  return {
    id: 'c-1',
    claimNumber: 'CLM-2026-000001',
    policyNumber: 'POL-MTR-2026-00012345-JAKARTA-SELATAN-KEBAYORAN-BARU-PERMATA-HIJAU-RUKO-BLOK-C-NO-17-PERLUASAN-BANJIR-HURU-HARA',
    insuredName: 'Budi Santoso',
    status: 'PENDING_AUTHORITY',
    version: 7,
    settlementAmount: '125000000',
    lossDate: '2026-10-10',
    allowedActions: ['GRANT_AUTHORITY', 'DECLINE'],
    updatedBy: 'Rina (Claims Handler)',
    ...overrides,
  };
}

const NAMES = ['Budi Santoso', 'Siti Aminah', 'Agus Pratama', 'Dewi Lestari', 'Rudi Hartono', 'Maya Sari'];

export function claimsFixture(n: number): ClaimSummary[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `c-${i + 1}`,
    claimNumber: `CLM-2026-${String(i + 1).padStart(6, '0')}`,
    policyNumber: `POL-MTR-2026-${String(10000 + i)}`,
    insuredName: NAMES[i % NAMES.length]!,
    status: CLAIM_STATUSES[i % CLAIM_STATUSES.length]!,
  }));
}

export function policiesFixture(): PolicyRow[] {
  const rows: PolicyRow[] = [];
  const holders = ['Andi', 'Bella', 'Citra', 'Dodi', 'Eka'];
  for (const prefix of ['a', 'ab', 'abc', 'b', 'c']) {
    holders.forEach((h, i) => rows.push({ id: `${prefix}-${i}`, policyNumber: `${prefix.toUpperCase()}-${1000 + i}`, holderName: `${h} ${prefix}` }));
  }
  return rows;
}
