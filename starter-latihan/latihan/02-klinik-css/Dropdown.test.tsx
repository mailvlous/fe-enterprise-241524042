// JANGAN UBAH FILE INI. Test ini adalah kriteria selesai latihan 02 (ditambah checklist manual di README).
import fs from 'node:fs';
import path from 'node:path';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Dropdown } from './Dropdown';

const css = fs.readFileSync(path.join(__dirname, 'klinik.css'), 'utf8');

describe('Latihan 02: klinik CSS', () => {
  it('menu dropdown dirender di luar kartu (portal), sehingga tidak bisa terpotong', async () => {
    const user = userEvent.setup();
    render(
      <div data-testid="kartu" style={{ overflow: 'hidden', transform: 'translateZ(0)' }}>
        <Dropdown label="Aksi lain" items={['Refer back', 'Cetak ringkasan']} />
      </div>,
    );
    await user.click(screen.getByRole('button', { name: 'Aksi lain' }));
    const menu = screen.getByRole('menu');
    expect(screen.getByTestId('kartu')).not.toContainElement(menu);
    expect(screen.getAllByRole('menuitem')).toHaveLength(2);
  });

  it('memilih item menutup menu', async () => {
    const user = userEvent.setup();
    render(<Dropdown label="Aksi lain" items={['Refer back']} />);
    await user.click(screen.getByRole('button', { name: 'Aksi lain' }));
    await user.click(screen.getByRole('menuitem', { name: 'Refer back' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('klinik.css tidak memakai z-index angka ajaib', () => {
    expect(css).not.toMatch(/z-index:\s*\d{3,}/);
  });

  it('klinik.css tidak memakai !important', () => {
    expect(css).not.toContain('!important');
  });
});
