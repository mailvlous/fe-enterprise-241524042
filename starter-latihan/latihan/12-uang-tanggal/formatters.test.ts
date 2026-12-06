// JANGAN UBAH FILE INI. Test ini adalah kriteria selesai latihan 12.
import { formatLossDate, formatRupiah, toClaimId } from './formatters';

// Laptop di WIB sering menyembunyikan bug zona waktu. Test ini memakai zona waktu user di New York.
const originalTz = process.env.TZ;
beforeAll(() => { process.env.TZ = 'America/New_York'; });
afterAll(() => { process.env.TZ = originalTz; });

describe('Latihan 12: uang, ID, dan tanggal', () => {
  it('formatRupiah memformat nilai besar tanpa kehilangan digit', () => {
    // Spasi diabaikan: "Rp 1.500.000" (gaya Intl.NumberFormat) dan "Rp1.500.000" sama-sama benar.
    const rp = (amount: string) => formatRupiah(amount).replace(/\s/g, '');
    expect(rp('0')).toBe('Rp0');
    expect(rp('1500000')).toBe('Rp1.500.000');
    expect(rp('9007199254740993')).toBe('Rp9.007.199.254.740.993');
  });

  it('ID dari backend (Long di Java) tetap utuh sebagai string', () => {
    expect(toClaimId('9007199254740993')).toBe('9007199254740993');
  });

  it('ID bertipe number ditolak, karena digitnya mungkin sudah berubah', () => {
    expect(() => toClaimId(9007199254740993)).toThrow();
    expect(() => toClaimId('12a')).toThrow();
  });

  it('tanggal kejadian tidak bergeser karena zona waktu', () => {
    expect(formatLossDate('2026-10-10')).toBe('10 Oktober 2026');
    expect(formatLossDate('2026-01-01')).toBe('1 Januari 2026');
  });
});
