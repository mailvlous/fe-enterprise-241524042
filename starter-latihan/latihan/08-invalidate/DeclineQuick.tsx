import { useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { performAction } from '@/api/claims';
import { claimQueries } from './queries';

export function DeclineQuick({ claimId }: { claimId: string }) {
  const queryClient = useQueryClient();
  const claim = useQuery(claimQueries.detail(claimId));
  const key = useRef(crypto.randomUUID());

  const decline = useMutation({
    mutationFn: (version: number) =>
      performAction(claimId, 'DECLINE', { reason: 'NOT_COVERED' }, { ifMatch: version, idempotencyKey: key.current }),
    onSuccess: updated => {
      key.current = crypto.randomUUID();
      queryClient.setQueryData(claimQueries.detail(claimId).queryKey, updated);
      void queryClient.invalidateQueries({ queryKey: claimQueries.all });
      void queryClient.invalidateQueries({ queryKey: ['my-work'] });
    },
  });

  if (!claim.data) return null;
  return (
    <div>
      <button type="button" disabled={decline.isPending} onClick={() => decline.mutate(claim.data.version)}>
        Decline cepat
      </button>
      {decline.isSuccess && <p>Klaim ditolak.</p>}
    </div>
  );
}
