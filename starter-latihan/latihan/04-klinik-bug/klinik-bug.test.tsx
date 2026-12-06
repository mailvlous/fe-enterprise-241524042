// JANGAN UBAH FILE INI. Test ini adalah kriteria selesai latihan 04.
import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { claimsFixture } from '@/mocks/fixtures';
import { PendingBadge } from './PendingBadge';
import { SortedClaims } from './SortedClaims';
import { uploadAll } from './uploadAll';
import { useJobPolling } from './useJobPolling';
import { DocumentNotes } from './DocumentNotes';

describe('Bug A: badge menampilkan angka "0"', () => {
  it('count 0 tidak merender apa pun', () => {
    const { container } = render(<PendingBadge count={0} />);
    expect(container).toBeEmptyDOMElement();
  });
  it('count 3 merender badge', () => {
    render(<PendingBadge count={3} />);
    expect(screen.getByRole('status')).toHaveTextContent('3 menunggu');
  });
});

describe('Bug B: mengurutkan mengubah data milik komponen lain', () => {
  it('daftar tampil terurut, tetapi array props tidak berubah', () => {
    const claims = claimsFixture(4).reverse();
    const originalOrder = claims.map(c => c.id);
    render(<SortedClaims claims={claims} />);
    expect(screen.getAllByRole('listitem').map(li => li.textContent)).toEqual(
      ['CLM-2026-000001', 'CLM-2026-000002', 'CLM-2026-000003', 'CLM-2026-000004'],
    );
    expect(claims.map(c => c.id)).toEqual(originalOrder);
  });
});

describe('Bug C: toast "selesai" muncul sebelum upload selesai', () => {
  it('menunggu semua upload dan melaporkan file yang gagal', async () => {
    const upload = vi.fn(async (f: { name: string }) => {
      await new Promise(r => setTimeout(r, f.name === 'a.pdf' ? 30 : 10));
      if (f.name === 'b.pdf') throw new Error('Ukuran file terlalu besar');
    });
    const result = await uploadAll([{ name: 'a.pdf' }, { name: 'b.pdf' }, { name: 'c.pdf' }], upload);
    // Urutan tidak dinilai: yang penting SEMUA upload sudah selesai saat hasil dikembalikan.
    expect([...result.succeeded].sort()).toEqual(['a.pdf', 'c.pdf']);
    expect(result.failed).toEqual(['b.pdf']);
  });
});

describe('Bug D: polling tidak pernah berhenti', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('berhenti setelah job DONE', async () => {
    const getStatus = vi.fn<(id: string) => Promise<'RUNNING' | 'DONE'>>()
      .mockResolvedValueOnce('RUNNING')
      .mockResolvedValue('DONE');
    const { result } = renderHook(() => useJobPolling('job-1', getStatus, 1000));
    await act(() => vi.advanceTimersByTimeAsync(2000));
    expect(result.current).toBe('DONE');
    const calls = getStatus.mock.calls.length;
    await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(getStatus).toHaveBeenCalledTimes(calls);
  });

  it('berhenti saat komponen di-unmount', async () => {
    const getStatus = vi.fn<(id: string) => Promise<'RUNNING' | 'DONE'>>().mockResolvedValue('RUNNING');
    const { unmount } = renderHook(() => useJobPolling('job-1', getStatus, 1000));
    await act(() => vi.advanceTimersByTimeAsync(1000));
    unmount();
    const calls = getStatus.mock.calls.length;
    await vi.advanceTimersByTimeAsync(5000);
    expect(getStatus).toHaveBeenCalledTimes(calls);
  });
});

describe('Bug E: catatan pindah ke dokumen lain', () => {
  it('catatan tetap menempel pada dokumennya setelah dokumen lain dihapus', async () => {
    const user = userEvent.setup();
    render(<DocumentNotes docs={[{ id: 'd-1', name: 'a.pdf' }, { id: 'd-2', name: 'b.pdf' }, { id: 'd-3', name: 'c.pdf' }]} />);
    await user.type(screen.getByLabelText('Catatan b.pdf'), 'Foto buram, minta ulang');
    await user.click(screen.getByRole('button', { name: 'Hapus a.pdf' }));
    expect(screen.getByLabelText('Catatan b.pdf')).toHaveValue('Foto buram, minta ulang');
  });
});
