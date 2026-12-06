import { ApiError } from '@/api/http';
import { STATUS_LABEL, type ClaimDetail } from '@/domain/claim';
import { useClaimAction } from './useClaimAction';

export function GrantAuthorityButton({ claim }: { claim: ClaimDetail }) {
  const grant = useClaimAction(claim, 'GRANT_AUTHORITY');
  const current = grant.data ?? claim;
  const apiError = grant.error instanceof ApiError ? grant.error : null;
  const conflict = apiError?.status === 409;

  return (
    <div>
      <p role="status">Status: {STATUS_LABEL[current.status]}</p>
      {conflict && (
        <div role="alert">
          {apiError.problem?.title ?? 'Klaim sudah diubah'}
          <button type="button" onClick={() => window.location.reload()}>Muat ulang</button>
        </div>
      )}
      {grant.isError && !conflict && <p role="alert">Terjadi kesalahan.</p>}
      <button type="button" disabled={grant.isPending} onClick={() => grant.mutate(undefined)}>
        {grant.isPending ? 'Memproses…' : 'Grant authority'}
      </button>
    </div>
  );
}
