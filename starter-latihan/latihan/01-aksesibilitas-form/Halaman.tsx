import { useState } from 'react';
import { DeclineDialog } from './DeclineDialog';

// Halaman untuk dicoba di browser (npm run dev → /latihan/01) dan diaudit dengan Lighthouse.
export default function Halaman() {
  const [result, setResult] = useState<string>('');
  return (
    <main style={{ maxWidth: 720, margin: '40px auto', padding: 16 }}>
      <h1>Claim File CLM-2026-000001</h1>
      <p>Coba selesaikan alur decline hanya dengan keyboard: Tab, Shift+Tab, Enter, Spasi, Esc.</p>
      <DeclineDialog onSubmit={v => setResult(`Terkirim: ${v.reason} — ${v.note || '(tanpa catatan)'}`)} />
      <p role="status">{result}</p>
    </main>
  );
}
