// TUGASMU: tulis test di file ini (minimal 4). Lihat README.
// Test-mu dianggap benar jika LULUS pada DeclineDialog.tsx dan GAGAL pada setiap komponen di folder mutants/.
import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse, delay } from 'msw';
import { server } from '@/mocks/server';
import { db } from '@/mocks/handlers';
import { claimFixture } from '@/mocks/fixtures';
import { renderWithProviders } from '@/test/render';
import { DeclineDialog } from '@target-11'; // = ./DeclineDialog.tsx, atau mutant saat pemeriksaan

// Mencatat setiap POST yang benar-benar dikirim ke server (header ikut dicatat).
let posts: { key: string | null; ifMatch: string | null }[];
beforeEach(() => {
  posts = [];
  server.events.on('request:start', ({ request }) => {
    if (request.method === 'POST') posts.push({ key: request.headers.get('Idempotency-Key'), ifMatch: request.headers.get('If-Match') });
  });
});
afterEach(() => server.events.removeAllListeners());

const ACTION_URL = '/api/claims/:id/actions/decline';

async function setup(claim = claimFixture()) {
  const { user } = renderWithProviders(<DeclineDialog claim={claim} />);
  return { user };
}

describe('Latihan 11: DeclineDialog', () => {
  it('alasan wajib: pesan error terhubung ke isian Alasan dan TIDAK ada request yang terkirim', async () => {
    const { user } = await setup();
    await user.click(screen.getByRole('button', { name: 'Kirim' }));

    const reason = screen.getByLabelText('Alasan');
    expect(reason).toHaveAttribute('aria-invalid', 'true');
    expect(reason).toHaveAccessibleDescription('Alasan wajib dipilih');

    await new Promise(r => setTimeout(r, 50));
    expect(posts).toHaveLength(0);
  });

  it('422 dari server: pesan error tampil di isian yang bersangkutan', async () => {
    server.use(
      http.post(ACTION_URL, () =>
        HttpResponse.json(
          { title: 'Data tidak valid', errors: [{ field: 'note', message: 'Catatan minimal 10 karakter' }] },
          { status: 422 },
        ),
      ),
    );
    const { user } = await setup();
    await user.selectOptions(screen.getByLabelText('Alasan'), 'NOT_COVERED');
    await user.type(screen.getByLabelText('Catatan'), 'pendek');
    await user.click(screen.getByRole('button', { name: 'Kirim' }));

    const note = screen.getByLabelText('Catatan');
    await waitFor(() => expect(note).toHaveAccessibleDescription('Catatan minimal 10 karakter'));
    expect(note).toHaveAttribute('aria-invalid', 'true');
    expect(posts).toHaveLength(1);
  });

  it('409 dari server: banner "Klaim sudah diubah"', async () => {
    const { user } = await setup(claimFixture({ version: 6 }));
    await user.selectOptions(screen.getByLabelText('Alasan'), 'NOT_COVERED');
    await user.click(screen.getByRole('button', { name: 'Kirim' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Klaim sudah diubah');
    expect(posts).toHaveLength(1);
  });

  it('klik ganda pada Kirim: hanya satu request dengan satu Idempotency-Key', async () => {
    server.use(http.post(ACTION_URL, async () => { await delay(150); }));
    const { user } = await setup();
    await user.selectOptions(screen.getByLabelText('Alasan'), 'NOT_COVERED');
    await user.dblClick(screen.getByRole('button', { name: 'Kirim' }));

    await waitFor(() => expect(db.transactions).toHaveLength(1));
    expect(posts).toHaveLength(1);
    expect(posts[0]!.key).toBeTruthy();
    expect(posts[0]!.ifMatch).toBe('"7"');
  });
});
