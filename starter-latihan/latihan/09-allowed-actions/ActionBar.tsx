import type { ClaimStatus } from '@/domain/claim';
import type { ClaimAction } from './contract';

export const ACTION_UI: Record<ClaimAction, { label: string }> = {
  GRANT_AUTHORITY: { label: 'Grant authority' },
  REFER_BACK: { label: 'Refer back' },
  DECLINE: { label: 'Decline' },
  REQUEST_INFO: { label: 'Minta informasi' },
};

interface Props {
  claim: { status: ClaimStatus; allowedActions: ClaimAction[] };
}

export function ActionBar({ claim }: Props) {
  return (
    <div role="toolbar" aria-label="Aksi klaim">
      {claim.allowedActions.map(a => (
        <button key={a} type="button">
          {ACTION_UI[a].label}
        </button>
      ))}
    </div>
  );
}
