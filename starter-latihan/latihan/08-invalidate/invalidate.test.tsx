// JANGAN UBAH FILE INI. Test ini adalah kriteria selesai latihan 08.
import { screen, waitFor, within } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import { MyWork } from './MyWork';
import { DeclineQuick } from './DeclineQuick';
import { Register } from './Register';

describe('Latihan 08: query key dan invalidation', () => {
  it('setelah decline, klaim hilang dari My Work tanpa refresh', async () => {
    const { user } = renderWithProviders(
      <>
        <MyWork />
        <DeclineQuick claimId="c-1" />
      </>,
    );
    const myWork = await screen.findByRole('list', { name: 'My Work' });
    await within(myWork).findByText(/CLM-2026-000001/);
    await user.click(await screen.findByRole('button', { name: 'Decline cepat' }));
    await screen.findByText('Klaim ditolak.');
    await waitFor(() => expect(within(myWork).queryByText(/CLM-2026-000001/)).not.toBeInTheDocument());
  });

  it('mengganti filter menampilkan data milik filter itu, bukan cache filter lain', async () => {
    const { user } = renderWithProviders(<Register />);
    const rows = () => within(screen.getByRole('list', { name: 'Claims Register' })).getAllByRole('listitem');

    await user.selectOptions(screen.getByLabelText('Status'), 'DECLINED');
    await waitFor(() => {
      expect(rows().length).toBeGreaterThan(0);
      for (const r of rows()) expect(r).toHaveTextContent('Ditolak');
    });

    await user.selectOptions(screen.getByLabelText('Status'), 'PENDING_AUTHORITY');
    await waitFor(() => {
      expect(rows().length).toBeGreaterThan(0);
      for (const r of rows()) expect(r).toHaveTextContent('Menunggu authority');
    });
  });
});
