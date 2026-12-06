import { http as mswHttp, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { db } from '@/mocks/handlers';
import { getClaim, performAction } from '@/api/claims';
import { ApiError } from '@/api/http';

describe('kode bersama', () => {
  it('getClaim mengembalikan klaim tervalidasi', async () => {
    const claim = await getClaim('c-1');
    expect(claim.version).toBe(7);
    expect(claim.settlementAmount).toBe('125000000');
  });

  it('versi usang ditolak 409 Problem Details', async () => {
    const err = await performAction('c-1', 'DECLINE', { reason: 'NOT_COVERED' }, { ifMatch: 6, idempotencyKey: 'k1' }).catch(e => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(409);
    expect(err.problem?.title).toBe('Klaim sudah diubah');
  });

  it('Idempotency-Key yang sama tidak membuat transaksi kedua', async () => {
    const opts = { ifMatch: 7, idempotencyKey: 'k2' };
    const a = await performAction('c-1', 'GRANT_AUTHORITY', undefined, opts);
    const b = await performAction('c-1', 'GRANT_AUTHORITY', undefined, opts);
    expect(b).toEqual(a);
    expect(db.transactions).toHaveLength(1);
  });

  it('DECLINE tanpa alasan → 422 per field', async () => {
    const err = await performAction('c-1', 'DECLINE', {}, { ifMatch: 7, idempotencyKey: 'k3' }).catch(e => e);
    expect(err.status).toBe(422);
    expect(err.problem?.errors?.[0]?.field).toBe('reason');
  });

  it('ApiError membawa request ID yang dikirim', async () => {
    let sent: string | null = null;
    server.use(mswHttp.get('/api/claims/:id', ({ request }) => {
      sent = request.headers.get('X-Request-Id');
      return HttpResponse.json({ title: 'Gagal' }, { status: 500 });
    }));
    const err = await getClaim('c-1').catch(e => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(sent).toBeTruthy();
    expect(err.requestId).toBe(sent);
  });
});
