import { http } from './http';
import {
  ClaimDetailSchema,
  type ClaimAction,
  type ClaimDetail,
  type ClaimDocument,
  type ClaimStatus,
  type ClaimSummary,
  type PolicyRow,
  type TimelineEvent,
} from '@/domain/claim';

export interface RegisterFilter {
  status?: ClaimStatus;
  q?: string;
}

const ACTION_PATH: Record<ClaimAction, string> = {
  GRANT_AUTHORITY: 'grant-authority',
  REFER_BACK: 'refer-back',
  DECLINE: 'decline',
};

export async function getClaim(id: string, signal?: AbortSignal): Promise<ClaimDetail> {
  return ClaimDetailSchema.parse(await http.get<unknown>(`/api/claims/${id}`, { signal }));
}

export function listClaims(filter: RegisterFilter, signal?: AbortSignal): Promise<ClaimSummary[]> {
  const params = new URLSearchParams();
  if (filter.status) params.set('status', filter.status);
  if (filter.q) params.set('q', filter.q);
  return http.get<ClaimSummary[]>(`/api/claims?${params}`, { signal });
}

export function getMyWork(signal?: AbortSignal): Promise<ClaimSummary[]> {
  return http.get<ClaimSummary[]>('/api/my-work', { signal });
}

export function searchPolicies(q: string, signal?: AbortSignal): Promise<PolicyRow[]> {
  return http.get<PolicyRow[]>(`/api/policies?q=${encodeURIComponent(q)}`, { signal });
}

export function getDocuments(claimId: string, signal?: AbortSignal): Promise<ClaimDocument[]> {
  return http.get<ClaimDocument[]>(`/api/claims/${claimId}/documents`, { signal });
}

export function getTimeline(claimId: string, signal?: AbortSignal): Promise<TimelineEvent[]> {
  return http.get<TimelineEvent[]>(`/api/claims/${claimId}/timeline`, { signal });
}

export async function performAction(
  id: string,
  action: ClaimAction,
  payload: unknown,
  opts: { ifMatch: number; idempotencyKey: string },
): Promise<ClaimDetail> {
  const data = await http.post<unknown>(`/api/claims/${id}/actions/${ACTION_PATH[action]}`, payload, {
    headers: { 'If-Match': `"${opts.ifMatch}"`, 'Idempotency-Key': opts.idempotencyKey },
  });
  return ClaimDetailSchema.parse(data);
}

