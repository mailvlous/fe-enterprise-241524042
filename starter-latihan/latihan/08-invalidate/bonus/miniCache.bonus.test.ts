// BONUS (opsional). Jalankan: npm run latihan -- 08 --bonus
import { fetchQuery, invalidate, setQueryData, subscribe, __resetCache } from './miniCache';

beforeEach(() => __resetCache());
afterEach(() => vi.useRealTimers());

describe('Bonus 08: cache mini buatan sendiri', () => {
  it('deduplikasi: dua fetchQuery bersamaan hanya memanggil fn sekali', async () => {
    const fn = vi.fn(async () => 'klaim-1');
    const q = { key: ['claims', 'detail', '1'], fn };
    const [a, b] = await Promise.all([fetchQuery(q), fetchQuery(q)]);
    expect(fn).toHaveBeenCalledTimes(1);
    expect([a, b]).toEqual(['klaim-1', 'klaim-1']);
  });

  it('staleTime: data segar dipakai ulang, data basi diambil ulang', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(0);
    const fn = vi.fn(async () => 'data');
    const q = { key: ['claims', 'register'], fn, staleTime: 1000 };
    await fetchQuery(q);
    vi.setSystemTime(500);
    await fetchQuery(q);
    expect(fn).toHaveBeenCalledTimes(1);
    vi.setSystemTime(1500);
    await fetchQuery(q);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('invalidate membandingkan prefix PER ELEMEN', async () => {
    const fn1 = vi.fn(async () => 1);
    const fn10 = vi.fn(async () => 10);
    const fnArchive = vi.fn(async () => 'arsip');
    const q1 = { key: ['claims', 'detail', '1'], fn: fn1, staleTime: 60_000 };
    const q10 = { key: ['claims', 'detail', '10'], fn: fn10, staleTime: 60_000 };
    const qArchive = { key: ['claimsArchive'], fn: fnArchive, staleTime: 60_000 };
    await Promise.all([fetchQuery(q1), fetchQuery(q10), fetchQuery(qArchive)]);

    invalidate(['claims', 'detail', '1']);
    await Promise.all([fetchQuery(q1), fetchQuery(q10)]);
    expect(fn1).toHaveBeenCalledTimes(2);
    expect(fn10).toHaveBeenCalledTimes(1);

    invalidate(['claims']);
    await fetchQuery(qArchive);
    expect(fnArchive).toHaveBeenCalledTimes(1);
  });

  it('setQueryData dan invalidate memberi tahu subscriber', () => {
    const listener = vi.fn();
    const unsubscribe = subscribe(['claims', 'detail', '1'], listener);
    setQueryData(['claims', 'detail', '1'], { status: 'DECLINED' });
    invalidate(['claims']);
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
  });

  it('request dibatalkan hanya saat TIDAK ADA LAGI yang memakai key-nya', async () => {
    let signal: AbortSignal | undefined;
    const fn = (s: AbortSignal) => {
      signal = s;
      return new Promise<string>((_, reject) => s.addEventListener('abort', () => reject(new Error('aborted'))));
    };
    const key = ['policies', 'a'];
    const unsubA = subscribe(key, () => {});
    const unsubB = subscribe(key, () => {});
    const pending = fetchQuery({ key, fn }).catch(() => 'dibatalkan');
    unsubA();
    expect(signal?.aborted).toBe(false);
    unsubB();
    expect(signal?.aborted).toBe(true);
    await expect(pending).resolves.toBe('dibatalkan');
  });
});
