import type { ClaimSummary } from '@/domain/claim';

export function SortedClaims({ claims }: { claims: ClaimSummary[] }) {
  const sorted = [...claims].sort((a, b) => a.claimNumber.localeCompare(b.claimNumber));
  return (
    <ol>
      {sorted.map(c => (
        <li key={c.id}>{c.claimNumber}</li>
      ))}
    </ol>
  );
}
