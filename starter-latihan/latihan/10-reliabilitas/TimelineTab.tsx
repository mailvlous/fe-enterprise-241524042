// JANGAN UBAH FILE INI. Komponen ini sengaja rapuh: data lama hasil migrasi kadang punya actor = null.
// Tugasmu bukan memperbaikinya, tetapi memastikan kegagalannya tidak menjatuhkan seluruh Claim File.
import { useQuery } from '@tanstack/react-query';
import { getTimeline } from '@/api/claims';
import type { TimelineEvent } from '@/domain/claim';

export function TimelineTab({ claimId }: { claimId: string }) {
  const timeline = useQuery({ queryKey: ['claims', 'timeline', claimId], queryFn: ({ signal }) => getTimeline(claimId, signal) });
  if (!timeline.data) return <p>Memuat…</p>;
  return (
    <ol>
      {timeline.data.map((e: TimelineEvent) => (
        <li key={e.id}>
          {e.at.slice(0, 10)} — {e.description} oleh {e.actor!.name}
        </li>
      ))}
    </ol>
  );
}
