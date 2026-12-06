// JANGAN UBAH FILE INI. Test ini adalah kriteria selesai latihan 10.
import { screen } from '@testing-library/react';
import { http, HttpResponse, delay } from 'msw';
import { server } from '@/mocks/server';
import { db } from '@/mocks/handlers';
import { renderWithProviders } from '@/test/render';
import { ClaimFile } from './ClaimFile';

// React mencetak error yang ditangkap error boundary ke console; di test ini memang disengaja.
beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => { vi.mocked(console.error).mockRestore(); });

describe('Latihan 10: empat state dan error boundary', () => {
  it('tab Timeline yang error tidak menjatuhkan seluruh halaman', async () => {
    db.timeline.set('c-1', [{ id: 't-9', at: '2026-10-12T10:00:00+07:00', description: 'Data migrasi', actor: null }]);
    const { user } = renderWithProviders(<ClaimFile claimId="c-1" />);
    await user.click(screen.getByRole('tab', { name: 'Timeline' }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Timeline gagal dimuat');
    expect(alert).toHaveTextContent(/Kode error: \S+/);

    await user.click(screen.getByRole('tab', { name: 'Ringkasan' }));
    expect(await screen.findByText(/CLM-2026-000001/)).toBeInTheDocument();
  });

  it('error API di tab Dokumen menampilkan request ID untuk dilaporkan ke tim support', async () => {
    server.use(http.get('/api/claims/:id/documents', () =>
      HttpResponse.json({ title: 'Layanan dokumen tidak tersedia' }, { status: 500, headers: { 'X-Request-Id': 'req-123' } })));
    const { user } = renderWithProviders(<ClaimFile claimId="c-1" />);
    await user.click(screen.getByRole('tab', { name: 'Dokumen' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('req-123');
  });

  it('daftar dokumen kosong punya tampilan sendiri', async () => {
    db.documents.set('c-1', []);
    const { user } = renderWithProviders(<ClaimFile claimId="c-1" />);
    await user.click(screen.getByRole('tab', { name: 'Dokumen' }));
    expect(await screen.findByText('Belum ada dokumen')).toBeInTheDocument();
  });

  it('saat data belum datang, ada tampilan memuat', async () => {
    server.use(http.get('/api/claims/:id/documents', async () => { await delay(200); }));
    const { user } = renderWithProviders(<ClaimFile claimId="c-1" />);
    await user.click(screen.getByRole('tab', { name: 'Dokumen' }));
    expect(screen.getByText('Memuat…')).toBeInTheDocument();
    expect(await screen.findByText('Laporan polisi.pdf')).toBeInTheDocument();
  });
});
