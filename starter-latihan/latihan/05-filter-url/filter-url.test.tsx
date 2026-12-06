// JANGAN UBAH FILE INI. Test ini adalah kriteria selesai latihan 05.
import { act, screen, waitFor, within } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import { ClaimsRegister } from './ClaimsRegister';

async function rowsShowOnly(label: string) {
  await waitFor(() => {
    const rows = within(screen.getByRole('list', { name: 'Daftar klaim' })).getAllByRole('listitem');
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(row).toHaveTextContent(label);
  });
}

describe('Latihan 05: filter Claims Register di URL', () => {
  it('membuka URL berisi filter (= refresh / link dari rekan) langsung menerapkan filter', async () => {
    renderWithProviders(<ClaimsRegister />, { route: '/claims?status=DECLINED' });
    expect(screen.getByLabelText('Status')).toHaveValue('DECLINED');
    await rowsShowOnly('Ditolak');
  });

  it('mengubah filter memperbarui URL', async () => {
    const { router, user } = renderWithProviders(<ClaimsRegister />, { route: '/claims' });
    await user.selectOptions(screen.getByLabelText('Status'), 'PENDING_AUTHORITY');
    expect(router.state.location.search).toContain('status=PENDING_AUTHORITY');
    await rowsShowOnly('Menunggu authority');
  });

  it('tombol Back mengembalikan filter sebelumnya', async () => {
    const { router, user } = renderWithProviders(<ClaimsRegister />, { route: '/claims?status=DECLINED' });
    await user.selectOptions(screen.getByLabelText('Status'), 'PENDING_AUTHORITY');
    await act(() => router.navigate(-1));
    expect(screen.getByLabelText('Status')).toHaveValue('DECLINED');
    await rowsShowOnly('Ditolak');
  });

  it('kata pencarian juga tersimpan di URL', async () => {
    const { router, user } = renderWithProviders(<ClaimsRegister />, { route: '/claims' });
    await user.type(screen.getByLabelText('Cari'), 'Siti');
    await waitFor(() => expect(router.state.location.search).toContain('q=Siti'));
  });
});
