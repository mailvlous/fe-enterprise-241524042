import { useEffect, useState } from 'react';
import { searchPolicies } from '@/api/claims';
import type { PolicyRow } from '@/domain/claim';

export const DEBOUNCE_MS = 300;

export function PolicySearch() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<PolicyRow[]>([]);

  useEffect(() => {
    if (!q) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const id = setTimeout(() => {
      searchPolicies(q, controller.signal)
        .then(setResults)
        .catch((err: unknown) => {
          if (err instanceof Error && err.name === 'AbortError') return;
          throw err;
        });
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(id);
      controller.abort();
    };
  }, [q]);

  return (
    <section>
      <input type="search" aria-label="Cari polis" placeholder="Nomor polis…" value={q} onChange={e => setQ(e.target.value)} />
      <ul aria-label="Hasil pencarian">
        {results.map(p => (
          <li key={p.id}>{p.policyNumber} — {p.holderName}</li>
        ))}
      </ul>
    </section>
  );
}
