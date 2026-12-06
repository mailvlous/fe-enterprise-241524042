import type { ClaimDetail } from '@/domain/claim';

export function formatSettlement(claim: ClaimDetail): string {
  if (claim.settlementAmount === null) return 'Belum ditetapkan';
  return 'Rp' + claim.settlementAmount.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function firstDocumentName(docs: { name: string }[]): string {
  return docs[0]?.name ?? '-';
}
