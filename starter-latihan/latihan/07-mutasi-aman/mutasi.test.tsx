// JANGAN UBAH FILE INI. Test ini adalah kriteria selesai latihan 07.
import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse, delay } from 'msw';
import { server } from '@/mocks/server';
import { db } from '@/mocks/handlers';
import { claimFixture } from '@/mocks/fixtures';
import { renderWithProviders } from '@/test/render';
import { GrantAuthorityButton } from './GrantAuthorityButton';

const ACTION_URL = '/api/claims/:id/actions/:action';
let posts: { ifMatch: string | null; key: string | null }[];

beforeEach(() => {
  posts = [];
  server.events.on('request:start', ({ request }) => {
    if (request.method === 'POST') posts.push({ ifMatch: request.headers.get('If-Match'), key: request.headers.get('Idempotency-Key') });
  });
  // Jaringan lambat: setiap aksi butuh 150 ms (handler ini lalu meneruskan ke server palsu).
  server.use(http.post(ACTION_URL, async () => { await delay(150); }));
});
afterEach(() => server.events.removeAllListeners());

describe('Latihan 07: mutasi aman', () => {
  it('klik tiga kali dengan cepat hanya mengirim satu request', async () => {
    const { user } = renderWithProviders(<GrantAuthorityButton claim={claimFixture()} />);
    const button = screen.getByRole('button', { name: 'Grant authority' });
    await user.click(button);
    await user.click(button);
    await user.click(button);
    await waitFor(() => expect(db.transactions).toHaveLength(1));
    expect(posts).toHaveLength(1);
  });

  it('mengirim If-Match berisi versi klaim yang sedang dilihat', async () => {
    const { user } = renderWithProviders(<GrantAuthorityButton claim={claimFixture()} />);
    await user.click(screen.getByRole('button', { name: 'Grant authority' }));
    await waitFor(() => expect(db.transactions).toHaveLength(1));
    expect(posts[0]!.ifMatch).toBe('"7"');
  });

  it('retry setelah koneksi putus memakai Idempotency-Key yang SAMA', async () => {
    server.use(http.post(ACTION_URL, () => HttpResponse.error(), { once: true }));
    const { user } = renderWithProviders(<GrantAuthorityButton claim={claimFixture()} />);
    await user.click(screen.getByRole('button', { name: 'Grant authority' }));
    await screen.findByRole('alert');
    await user.click(screen.getByRole('button', { name: 'Grant authority' }));
    await waitFor(() => expect(posts).toHaveLength(2));
    await waitFor(() => expect(db.transactions).toHaveLength(1));
    expect(posts[1]!.key).toBeTruthy();
    expect(posts[1]!.key).toBe(posts[0]!.key);
  });

  it('status setelah aksi diambil dari jawaban server, bukan ditebak', async () => {
    // Nilai klaim di atas limit Supervisor: server menjawab status masih PENDING_AUTHORITY (butuh Manager).
    // Props dibekukan: mengubah claim.status secara langsung akan error (dan memang dilarang).
    const claim = Object.freeze(claimFixture({ status: 'COVERAGE_VERIFICATION' }));
    const { user } = renderWithProviders(<GrantAuthorityButton claim={claim} />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Verifikasi coverage');
    await user.click(screen.getByRole('button', { name: 'Grant authority' }));
    await waitFor(() => expect(status).not.toHaveTextContent('Verifikasi coverage'));
    expect(status).toHaveTextContent('Menunggu authority');
    expect(claim.status).toBe('COVERAGE_VERIFICATION');
  });

  it('konflik versi (409) ditampilkan jelas dengan ajakan memuat ulang', async () => {
    const { user } = renderWithProviders(<GrantAuthorityButton claim={claimFixture({ version: 6 })} />);
    await user.click(screen.getByRole('button', { name: 'Grant authority' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Klaim sudah diubah');
    expect(screen.getByRole('button', { name: 'Muat ulang' })).toBeInTheDocument();
  });
});
