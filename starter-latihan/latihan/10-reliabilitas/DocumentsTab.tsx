import { useQuery } from '@tanstack/react-query';
import { getDocuments } from '@/api/claims';
import { ApiError } from '@/api/http';

export function DocumentsTab({ claimId }: { claimId: string }) {
  const docs = useQuery({ queryKey: ['claims', 'documents', claimId], queryFn: ({ signal }) => getDocuments(claimId, signal) });

  if (docs.isPending) return <p>Memuat…</p>;

  if (docs.isError) {
    const requestId = docs.error instanceof ApiError ? docs.error.requestId : '-';
    return (
      <div role="alert">
        Gagal memuat dokumen. {docs.error.message} (request ID: {requestId})
      </div>
    );
  }

  if (docs.data.length === 0) return <p>Belum ada dokumen</p>;

  return (
    <ul>
      {docs.data.map(d => (
        <li key={d.id}>{d.name}</li>
      ))}
    </ul>
  );
}
