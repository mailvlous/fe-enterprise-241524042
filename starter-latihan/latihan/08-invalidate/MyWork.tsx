import { useQuery } from '@tanstack/react-query';
import { STATUS_LABEL } from '@/domain/claim';
import { claimQueries } from './queries';

export function MyWork() {
  const myWork = useQuery(claimQueries.myWork());
  if (myWork.isPending) return <p>Memuat My Work…</p>;
  if (myWork.isError) return <p role="alert">Gagal memuat My Work.</p>;
  return (
    <ul aria-label="My Work">
      {myWork.data.map(c => (
        <li key={c.id}>{c.claimNumber} — {STATUS_LABEL[c.status]}</li>
      ))}
    </ul>
  );
}
