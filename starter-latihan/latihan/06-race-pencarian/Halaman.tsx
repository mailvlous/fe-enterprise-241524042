import { PolicySearch } from './PolicySearch';

// npm run dev → /latihan/06. Buka DevTools → Network → throttling "Slow 3G", lalu ketik "a", tunggu sebentar, ketik "b".
export default function Halaman() {
  return (
    <main style={{ maxWidth: 720, margin: '40px auto', padding: 16 }}>
      <h1>Pencarian polis</h1>
      <p>Coba kata: <code>a</code>, <code>ab</code>, <code>abc</code>, <code>b</code>, <code>c</code>.</p>
      <PolicySearch />
    </main>
  );
}
