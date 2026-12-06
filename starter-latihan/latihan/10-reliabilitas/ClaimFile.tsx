import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getClaim } from '@/api/claims';
import { STATUS_LABEL } from '@/domain/claim';
import { DocumentsTab } from './DocumentsTab';
import { TabErrorBoundary } from './TabErrorBoundary';
import { TimelineTab } from './TimelineTab';

const TABS = ['Ringkasan', 'Dokumen', 'Timeline'] as const;
type Tab = (typeof TABS)[number];

function SummaryTab({ claimId }: { claimId: string }) {
  const claim = useQuery({ queryKey: ['claims', 'detail', claimId], queryFn: ({ signal }) => getClaim(claimId, signal) });
  if (!claim.data) return null;
  return (
    <dl>
      <dt>Nomor klaim</dt><dd>{claim.data.claimNumber}</dd>
      <dt>Status</dt><dd>{STATUS_LABEL[claim.data.status]}</dd>
    </dl>
  );
}

export function ClaimFile({ claimId }: { claimId: string }) {
  const [tab, setTab] = useState<Tab>('Ringkasan');
  return (
    <div>
      <div role="tablist" aria-label="Claim File">
        {TABS.map(t => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={tab}>
        <TabErrorBoundary key={tab} name={tab}>
          {tab === 'Ringkasan' && <SummaryTab claimId={claimId} />}
          {tab === 'Dokumen' && <DocumentsTab claimId={claimId} />}
          {tab === 'Timeline' && <TimelineTab claimId={claimId} />}
        </TabErrorBoundary>
      </div>
    </div>
  );
}
