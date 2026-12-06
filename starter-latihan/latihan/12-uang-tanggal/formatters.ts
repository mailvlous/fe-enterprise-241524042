export function formatRupiah(amount: string): string {
  if (!/^\d+$/.test(amount)) throw new Error(`Nominal tidak valid: ${amount}`);
  return 'Rp' + amount.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function toClaimId(raw: unknown): string {
  if (typeof raw === 'string' && /^\d+$/.test(raw)) return raw;
  throw new TypeError('ID klaim harus berupa string angka');
}

const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

// lossDate = tanggal kalender dari backend, mis. "2026-10-10"
export function formatLossDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  if (!year || !month || !day) throw new Error(`Tanggal tidak valid: ${iso}`);
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}
