// JANGAN UBAH FILE INI. Test ini adalah kriteria selesai latihan 03.
import fs from 'node:fs';
import path from 'node:path';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { claimFixture } from '@/mocks/fixtures';
import { ApiError } from '@/api/http';
import { CLAIM_STATUSES } from '@/domain/claim';
import { statusLabel } from './statusLabel';
import { getClaimDetail, ClaimDataError } from './claimApi';
import { formatSettlement, firstDocumentName } from './formatClaim';
import { toMessage } from './toMessage';

describe('Latihan 03: TypeScript strict + validasi runtime', () => {
  it('settlementAmount null ditampilkan "Belum ditetapkan", bukan crash', async () => {
    server.use(http.get('/api/claims/:id', () => HttpResponse.json(claimFixture({ settlementAmount: null }))));
    const claim = await getClaimDetail('c-1');
    expect(formatSettlement(claim)).toBe('Belum ditetapkan');
  });

  it('nilai settlement diformat dengan pemisah ribuan', async () => {
    const claim = await getClaimDetail('c-1');
    expect(formatSettlement(claim)).toBe('Rp125.000.000');
  });

  it('field yang berganti nama di backend → ClaimDataError yang jelas di API client', async () => {
    const { settlementAmount, ...rest } = claimFixture();
    server.use(http.get('/api/claims/:id', () => HttpResponse.json({ ...rest, settlemntAmount: settlementAmount })));
    const error: unknown = await getClaimDetail('c-1').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ClaimDataError);
    expect(String(error)).toContain('settlementAmount');
  });

  it('setiap status punya label', () => {
    for (const s of CLAIM_STATUSES) expect(statusLabel(s)).toMatch(/\S/);
  });

  it('daftar dokumen kosong tidak membuat crash', () => {
    expect(firstDocumentName([])).toBe('-');
    expect(firstDocumentName([{ name: 'Laporan polisi.pdf' }])).toBe('Laporan polisi.pdf');
  });

  it('toMessage aman untuk error apa pun', () => {
    expect(toMessage(new ApiError(500, 'req-1', { title: 'Server sedang sibuk' }))).toBe('Server sedang sibuk');
    expect(toMessage(new Error('Koneksi terputus'))).toBe('Koneksi terputus');
    expect(toMessage('boom')).toBe('Terjadi kesalahan tak dikenal');
  });

  it('tidak ada any atau type assertion (as) di kode latihan', () => {
    const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    for (const f of files) {
      const code = fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\/\/.*$/gm, '');
      expect(code, `${f} masih memakai any`).not.toMatch(/:\s*any\b|<any>|any\[\]/);
      expect(code, `${f} masih memakai "as"`).not.toMatch(/\bas\s+(?!const\b)\w/);
    }
  });
});
