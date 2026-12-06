import { Link } from 'react-router-dom';

const PAGES = [
  { path: '/latihan/01', title: '01 — Dialog Decline (keyboard & Lighthouse)' },
  { path: '/latihan/02', title: '02 — Klinik CSS (cek di 1280 px dan 768 px)' },
  { path: '/latihan/06', title: '06 — Pencarian polis (coba dengan Slow 3G)' },
  { path: '/latihan/07', title: '07 — Grant authority (coba di dua tab)' },
];

export function IndexLatihan() {
  return (
    <main style={{ maxWidth: 720, margin: '40px auto', padding: 16 }}>
      <h1>Latihan Front End Enterprise</h1>
      <p>Sebagian besar latihan dicek lewat test (<code>npm run latihan -- NN</code>). Halaman di bawah untuk latihan yang perlu dilihat langsung di browser.</p>
      <ul>
        {PAGES.map(p => (
          <li key={p.path}><Link to={p.path}>{p.title}</Link></li>
        ))}
      </ul>
    </main>
  );
}
