// JANGAN UBAH FILE INI. Test ini adalah kriteria selesai latihan 01.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DeclineDialog } from './DeclineDialog';

function setup() {
  const onSubmit = vi.fn();
  const user = userEvent.setup();
  render(<DeclineDialog onSubmit={onSubmit} />);
  return { onSubmit, user };
}

async function openWithKeyboard(user: ReturnType<typeof userEvent.setup>) {
  await user.tab();
  await user.keyboard('{Enter}');
  return screen.getByRole('dialog', { name: 'Decline klaim' });
}

describe('Latihan 01: dialog Decline', () => {
  it('tombol Decline bisa dicapai dengan Tab dan dibuka dengan Enter', async () => {
    const { user } = setup();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Decline' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('dialog', { name: 'Decline klaim' })).toBeInTheDocument();
  });

  it('setiap isian punya label yang terbaca', async () => {
    const { user } = setup();
    await openWithKeyboard(user);
    expect(screen.getByLabelText('Alasan')).toHaveRole('combobox');
    expect(screen.getByLabelText('Catatan')).toHaveRole('textbox');
  });

  it('error alasan ditandai dan terhubung ke isiannya', async () => {
    const { user, onSubmit } = setup();
    await openWithKeyboard(user);
    await user.click(screen.getByRole('button', { name: 'Kirim' }));
    const reason = screen.getByLabelText('Alasan');
    expect(reason).toHaveAttribute('aria-invalid', 'true');
    expect(reason).toHaveAccessibleDescription('Alasan wajib dipilih');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('Enter di kolom Catatan menyubmit form', async () => {
    const { user, onSubmit } = setup();
    await openWithKeyboard(user);
    await user.selectOptions(screen.getByLabelText('Alasan'), 'NOT_COVERED');
    await user.type(screen.getByLabelText('Catatan'), 'Kendaraan dipakai untuk usaha{Enter}');
    expect(onSubmit).toHaveBeenCalledWith({ reason: 'NOT_COVERED', note: 'Kendaraan dipakai untuk usaha' });
  });

  it('Batal tidak mengirim apa pun, menutup dialog, dan mengembalikan fokus', async () => {
    const { user, onSubmit } = setup();
    await openWithKeyboard(user);
    await user.selectOptions(screen.getByLabelText('Alasan'), 'NOT_COVERED');
    await user.click(screen.getByRole('button', { name: 'Batal' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Decline' })).toHaveFocus();
  });
});
