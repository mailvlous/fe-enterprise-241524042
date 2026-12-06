import type { ClaimStatus } from '@/domain/claim';

export function statusLabel(s: ClaimStatus): string {
  switch (s) {
    case 'FNOL_DRAFT':
      return 'Draft FNOL';
    case 'COVERAGE_VERIFICATION':
      return 'Verifikasi coverage';
    case 'PENDING_AUTHORITY':
      return 'Menunggu authority';
    case 'SETTLEMENT_APPROVED':
      return 'Settlement disetujui';
    case 'SETTLED':
      return 'Selesai dibayar';
    case 'DECLINED':
      return 'Ditolak';
    default: {
      const unreachable: never = s;
      return unreachable;
    }
  }
}
