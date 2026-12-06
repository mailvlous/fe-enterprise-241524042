import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { listClaims, type RegisterFilter } from '@/api/claims';
import { CLAIM_STATUSES, STATUS_LABEL, type ClaimStatus } from '@/domain/claim';

const isStatus = (v: string | null): v is ClaimStatus => !!v && CLAIM_STATUSES.some(s => s === v);

export function ClaimsRegister() {
  const [params, setParams] = useSearchParams();

  const rawStatus = params.get('status');
  const status = isStatus(rawStatus) ? rawStatus : undefined;
  const q = params.get('q') ?? '';

  const filter: RegisterFilter = { status, q: q || undefined };
  const claims = useQuery({
    queryKey: ['claims', 'register', filter],
    queryFn: ({ signal }) => listClaims(filter, signal),
  });

  const setStatus = (value: ClaimStatus | '') =>
    setParams(prev => {
      const next = new URLSearchParams(prev);
      if (value) next.set('status', value);
      else next.delete('status');
      return next;
    });

  const setQuery = (value: string) =>
    setParams(prev => {
      const next = new URLSearchParams(prev);
      if (value) next.set('q', value);
      else next.delete('q');
      return next;
    }, { replace: true });

  return (
    <section>
      <h1>Claims Register</h1>
      <div style={{ display: 'flex', gap: 8 }}>
        <select aria-label="Status" value={status ?? ''} onChange={e => setStatus(e.target.value as ClaimStatus | '')}>
          <option value="">Semua status</option>
          {CLAIM_STATUSES.map(s => (
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
          ))}
        </select>
        <input type="search" aria-label="Cari" value={q} onChange={e => setQuery(e.target.value)} />
      </div>

      {claims.isPending && <p>Memuat…</p>}
      {claims.isError && <p role="alert">Gagal memuat klaim.</p>}
      {claims.data && (
        <ul aria-label="Daftar klaim">
          {claims.data.map(c => (
            <li key={c.id}>{c.claimNumber} — {c.insuredName} — {STATUS_LABEL[c.status]}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
