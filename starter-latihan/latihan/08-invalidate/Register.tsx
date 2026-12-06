import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CLAIM_STATUSES, STATUS_LABEL, type ClaimStatus } from '@/domain/claim';
import { claimQueries } from './queries';

const isStatus = (v: string): v is ClaimStatus => CLAIM_STATUSES.some(s => s === v);

export function Register() {
  const [status, setStatus] = useState<ClaimStatus | undefined>(undefined);
  const claims = useQuery(claimQueries.register({ status }));
  return (
    <section>
      <select aria-label="Status" value={status ?? ''} onChange={e => setStatus(isStatus(e.target.value) ? e.target.value : undefined)}>
        <option value="">Semua status</option>
        {CLAIM_STATUSES.map(s => (
          <option key={s} value={s}>{STATUS_LABEL[s]}</option>
        ))}
      </select>
      {claims.data && (
        <ul aria-label="Claims Register">
          {claims.data.map(c => (
            <li key={c.id}>{c.claimNumber} — {STATUS_LABEL[c.status]}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
