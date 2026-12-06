import { STATUS_LABEL, CLAIM_STATUSES } from '@/domain/claim';
import { claimFixture, claimsFixture } from '@/mocks/fixtures';
import { Dropdown } from './Dropdown';
import './klinik.css';

// Halaman latihan 02 (npm run dev → /latihan/02). Cek di lebar 1280 px dan 768 px (DevTools → Toggle device toolbar).
export default function KlinikCss() {
  const claim = claimFixture();
  const rows = claimsFixture(60);
  return (
    <div>
      <h1 style={{ padding: '0 16px' }}>Kasus A + B: Claim File</h1>
      <div className="claim-file">
        <header className="cf-header">
          <div className="cf-title-row">
            <span className="cf-badge">{STATUS_LABEL[claim.status]}</span>
            <div className="cf-meta">
              <span className="cf-label">Nomor polis</span>
              <span className="cf-policy" title={claim.policyNumber}>{claim.policyNumber}</span>
            </div>
            <span className="cf-insured">{claim.insuredName}</span>
          </div>
        </header>
        <nav className="cf-tabs" aria-label="Bagian klaim">
          {['Ringkasan', 'Dokumen', 'Timeline'].map(t => (
            <button key={t} type="button" className="cf-btn">{t}</button>
          ))}
        </nav>
        <section className="cf-main">
          <div className="card">
            <h2>Keputusan</h2>
            <div className="action-bar">
              <button type="button" className="cf-btn cf-btn-primary">Grant authority</button>
              <button type="button" className="cf-btn">Decline</button>
              <Dropdown label="Aksi lain" items={['Refer back', 'Minta dokumen', 'Cetak ringkasan']} />
            </div>
          </div>
        </section>
        <aside className="cf-side">
          <h2>Ringkasan</h2>
          <p>Tanggal kejadian: {claim.lossDate}</p>
          <p>Nilai settlement: Rp{claim.settlementAmount}</p>
        </aside>
      </div>

      <h1 style={{ padding: '0 16px' }}>Kasus C: Claims Register</h1>
      <div style={{ padding: 16 }}>
        <div className="register">
          <table>
            <thead>
              <tr><th>Nomor klaim</th><th>Tertanggung</th><th>Polis</th><th>Status</th></tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id}>
                  <td>{r.claimNumber}</td><td>{r.insuredName}</td><td>{r.policyNumber}</td>
                  <td>{STATUS_LABEL[r.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>Total {rows.length} klaim, {CLAIM_STATUSES.length} jenis status.</p>
      </div>
    </div>
  );
}
