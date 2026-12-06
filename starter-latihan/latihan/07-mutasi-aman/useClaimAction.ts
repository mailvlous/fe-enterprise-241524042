import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { performAction } from '@/api/claims';
import type { ClaimAction, ClaimDetail } from '@/domain/claim';

export function useClaimAction(claim: ClaimDetail, action: ClaimAction) {
  const queryClient = useQueryClient();
  const idempotencyKey = useRef(crypto.randomUUID());
  return useMutation({
    mutationFn: (payload?: unknown) =>
      performAction(claim.id, action, payload, {
        ifMatch: claim.version,
        idempotencyKey: idempotencyKey.current,
      }),
    onSuccess: updated => {
      idempotencyKey.current = crypto.randomUUID();
      queryClient.setQueryData(['claims', 'detail', claim.id], updated);
      void queryClient.invalidateQueries({ queryKey: ['claims'] });
    },
  });
}
