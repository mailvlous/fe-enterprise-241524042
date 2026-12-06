import { http, HttpResponse, delay } from 'msw';
import type { ClaimDetail, ClaimDocument, TimelineEvent } from '@/domain/claim';
import { claimFixture, claimsFixture, policiesFixture } from './fixtures';

// "Database" in-memory. resetDb() dipanggil sebelum setiap test.
export const db = {
  claims: new Map<string, ClaimDetail>(),
  idempotency: new Map<string, ClaimDetail>(),
  transactions: [] as { claimId: string; action: string; key: string }[],
  documents: new Map<string, ClaimDocument[]>(),
  timeline: new Map<string, TimelineEvent[]>(),
};

export function resetDb() {
  db.claims.clear();
  db.idempotency.clear();
  db.transactions.length = 0;
  db.documents.clear();
  db.timeline.clear();
  for (const s of claimsFixture(30)) {
    db.claims.set(s.id, claimFixture({ ...s, version: 1, allowedActions: [] }));
  }
  db.claims.set('c-1', claimFixture());
  db.documents.set('c-1', [
    { id: 'd-1', name: 'Foto kerusakan.jpg' },
    { id: 'd-2', name: 'Laporan polisi.pdf' },
  ]);
  db.timeline.set('c-1', [
    { id: 't-1', at: '2026-10-11T09:00:00+07:00', description: 'Klaim didaftarkan', actor: { name: 'Rina' } },
    { id: 't-2', at: '2026-10-12T14:30:00+07:00', description: 'Coverage diverifikasi', actor: { name: 'Bayu' } },
  ]);
}
resetDb();

const summary = (c: ClaimDetail) => ({
  id: c.id,
  claimNumber: c.claimNumber,
  policyNumber: c.policyNumber,
  insuredName: c.insuredName,
  status: c.status,
});

const withRequestId = (request: Request) => ({ 'X-Request-Id': request.headers.get('X-Request-Id') ?? crypto.randomUUID() });

const ACTION_FROM_PATH: Record<string, string> = {
  'grant-authority': 'GRANT_AUTHORITY',
  'refer-back': 'REFER_BACK',
  decline: 'DECLINE',
};

const AUTHORITY_LIMIT = 100_000_000n;

export const handlers = [
  http.get('/api/claims', async ({ request }) => {
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const q = url.searchParams.get('q')?.toLowerCase();
    await delay(import.meta.env?.MODE === 'test' ? 0 : 300);
    const rows = [...db.claims.values()]
      .filter(c => !status || c.status === status)
      .filter(c => !q || c.insuredName.toLowerCase().includes(q) || c.claimNumber.toLowerCase().includes(q))
      .map(summary);
    return HttpResponse.json(rows, { headers: withRequestId(request) });
  }),

  http.get('/api/claims/:id', ({ params, request }) => {
    const claim = db.claims.get(String(params.id));
    if (!claim) return HttpResponse.json({ title: 'Klaim tidak ditemukan' }, { status: 404, headers: withRequestId(request) });
    return HttpResponse.json(claim, { headers: withRequestId(request) });
  }),

  http.get('/api/my-work', ({ request }) => {
    const rows = [...db.claims.values()]
      .filter(c => c.status === 'PENDING_AUTHORITY' || c.status === 'COVERAGE_VERIFICATION')
      .map(summary);
    return HttpResponse.json(rows, { headers: withRequestId(request) });
  }),

  http.get('/api/policies', async ({ request }) => {
    const q = new URL(request.url).searchParams.get('q') ?? '';
    // Di browser: kata pendek lebih lambat (hasilnya lebih banyak), sehingga race condition latihan 06 bisa dilihat.
    await delay(import.meta.env?.MODE === 'test' ? 0 : q.length <= 1 ? 1500 : 300);
    const rows = policiesFixture().filter(p => p.id.startsWith(`${q.toLowerCase()}-`));
    return HttpResponse.json(rows, { headers: withRequestId(request) });
  }),

  http.get('/api/claims/:id/documents', ({ params, request }) =>
    HttpResponse.json(db.documents.get(String(params.id)) ?? [], { headers: withRequestId(request) })),

  http.get('/api/claims/:id/timeline', ({ params, request }) =>
    HttpResponse.json(db.timeline.get(String(params.id)) ?? [], { headers: withRequestId(request) })),

  http.post('/api/claims/:id/actions/:action', async ({ params, request }) => {
    const headers = withRequestId(request);
    const claim = db.claims.get(String(params.id));
    const action = ACTION_FROM_PATH[String(params.action)];
    if (!claim || !action) return HttpResponse.json({ title: 'Tidak ditemukan' }, { status: 404, headers });

    const key = request.headers.get('Idempotency-Key');
    if (!key) return HttpResponse.json({ title: 'Idempotency-Key wajib' }, { status: 400, headers });
    const replay = db.idempotency.get(key);
    if (replay) return HttpResponse.json(replay, { headers }); // request ulang → hasil pertama

    if (request.headers.get('If-Match') !== `"${claim.version}"`) {
      return HttpResponse.json(
        { type: '/problems/version-conflict', title: 'Klaim sudah diubah', status: 409, detail: `Terakhir diubah oleh ${claim.updatedBy}` },
        { status: 409, headers },
      );
    }

    const body = (await request.json().catch(() => ({}))) as { reason?: string };
    if (action === 'DECLINE' && !body.reason) {
      return HttpResponse.json(
        { type: '/problems/validation', title: 'Data tidak valid', status: 422, errors: [{ field: 'reason', message: 'Alasan wajib dipilih' }] },
        { status: 422, headers },
      );
    }

    let status = claim.status;
    if (action === 'DECLINE') status = 'DECLINED';
    if (action === 'REFER_BACK') status = 'COVERAGE_VERIFICATION';
    if (action === 'GRANT_AUTHORITY') {
      // Di atas limit Supervisor, klaim masih butuh authority Manager.
      status = BigInt(claim.settlementAmount ?? '0') > AUTHORITY_LIMIT ? 'PENDING_AUTHORITY' : 'SETTLEMENT_APPROVED';
    }
    const updated: ClaimDetail = { ...claim, status, version: claim.version + 1, allowedActions: [], updatedBy: 'Anda' };
    db.claims.set(claim.id, updated);
    db.idempotency.set(key, updated);
    db.transactions.push({ claimId: claim.id, action, key });
    return HttpResponse.json(updated, { headers });
  }),
];
