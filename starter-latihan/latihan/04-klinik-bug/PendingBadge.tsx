export function PendingBadge({ count }: { count: number }) {
  return <>{count > 0 && <span role="status">{count} menunggu</span>}</>;
}
