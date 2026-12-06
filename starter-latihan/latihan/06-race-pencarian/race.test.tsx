// JANGAN UBAH FILE INI. Test ini adalah kriteria selesai latihan 06.
// Memakai timer sungguhan: wajar jika test ini butuh ±3 detik.
import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse, delay } from 'msw';
import { server } from '@/mocks/server';
import { policiesFixture } from '@/mocks/fixtures';
import { renderWithProviders } from '@/test/render';
import { PolicySearch } from './PolicySearch';

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
let requests: { q: string; signal: AbortSignal }[];

beforeEach(() => {
  requests = [];
  // Server palsu: pencarian "a" lambat (1 detik) karena hasilnya banyak, pencarian lain cepat (50 ms).
  server.use(
    http.get('/api/policies', async ({ request }) => {
      const q = new URL(request.url).searchParams.get('q') ?? '';
      requests.push({ q, signal: request.signal });
      await delay(q === 'a' ? 1000 : 50);
      return HttpResponse.json(policiesFixture().filter(p => p.id.startsWith(`${q}-`)));
    }),
  );
});

const resultTexts = () =>
  within(screen.getByRole('list', { name: 'Hasil pencarian' }))
    .queryAllByRole('listitem')
    .map(li => li.textContent ?? '');

describe('Latihan 06: race condition pencarian polis', () => {
  it('mengetik cepat hanya mengirim satu request (debounce)', async () => {
    const { user } = renderWithProviders(<PolicySearch />);
    await user.type(screen.getByLabelText('Cari polis'), 'ab');
    await sleep(700);
    expect(requests.map(r => r.q)).toEqual(['ab']);
  });

  it('hasil usang tidak pernah menimpa hasil terbaru, dan request usang dibatalkan', async () => {
    const { user } = renderWithProviders(<PolicySearch />);
    const input = screen.getByLabelText('Cari polis');
    await user.type(input, 'a');
    await sleep(350); // request "a" sedang berjalan (lambat)
    await user.type(input, 'b');

    await waitFor(() => {
      expect(resultTexts().length).toBeGreaterThan(0);
      for (const text of resultTexts()) expect(text).toMatch(/^AB-/);
    });
    await sleep(1100); // tunggu sampai jawaban "a" seharusnya sudah datang
    for (const text of resultTexts()) expect(text).toMatch(/^AB-/);

    const stale = requests.find(r => r.q === 'a');
    expect(stale?.signal.aborted).toBe(true);
  });
});
