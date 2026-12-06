// JANGAN UBAH FILE INI. Test ini adalah kriteria selesai latihan 09.
import fs from 'node:fs';
import path from 'node:path';
import { render, screen } from '@testing-library/react';
import { ActionBar } from './ActionBar';

const buttonNames = () => screen.queryAllByRole('button').map(b => b.textContent);

describe('Latihan 09: aksi dari allowedActions', () => {
  it('menampilkan tepat aksi yang diizinkan server, dengan urutan dari server', () => {
    render(<ActionBar claim={{ status: 'PENDING_AUTHORITY', allowedActions: ['DECLINE', 'REQUEST_INFO'] }} />);
    expect(buttonNames()).toEqual(['Decline', 'Minta informasi']);
  });

  it('server tidak mengizinkan apa pun → tidak ada tombol, apa pun statusnya', () => {
    render(<ActionBar claim={{ status: 'PENDING_AUTHORITY', allowedActions: [] }} />);
    expect(buttonNames()).toEqual([]);
  });

  it('front end tidak menebak aturan workflow: jika server mengizinkan, tombol tampil', () => {
    render(<ActionBar claim={{ status: 'COVERAGE_VERIFICATION', allowedActions: ['GRANT_AUTHORITY'] }} />);
    expect(buttonNames()).toEqual(['Grant authority']);
  });

  it('ACTION_UI dideklarasikan sebagai Record<ClaimAction, …>', () => {
    const code = fs.readFileSync(path.join(__dirname, 'ActionBar.tsx'), 'utf8');
    expect(code).toMatch(/Record<\s*ClaimAction\s*,/);
  });
});
