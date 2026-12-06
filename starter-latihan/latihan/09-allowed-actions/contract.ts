// Mensimulasikan tipe yang di-generate dari kontrak OpenAPI backend versi terbaru.
// Backend baru saja menambah aksi REQUEST_INFO ("Minta informasi"). JANGAN UBAH FILE INI.
export const CLAIM_ACTIONS = ['GRANT_AUTHORITY', 'REFER_BACK', 'DECLINE', 'REQUEST_INFO'] as const;
export type ClaimAction = (typeof CLAIM_ACTIONS)[number];
