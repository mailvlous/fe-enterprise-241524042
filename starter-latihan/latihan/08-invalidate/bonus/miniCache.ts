// BONUS: implementasikan cache server-state versi sederhana (modul bagian 9).
// Kontrak sama dengan modul: fetchQuery, subscribe, setQueryData, invalidate.

export type Key = readonly unknown[];

export interface Query<T> {
  key: Key;
  fn: (signal: AbortSignal) => Promise<T>;
  staleTime?: number;
}

interface Entry {
  key: Key;
  data?: unknown;
  updatedAt: number;
  promise?: Promise<unknown>;
  controller?: AbortController;
}

const serialize = (key: Key) => JSON.stringify(key);

let cache = new Map<string, Entry>();
let listeners = new Map<string, Set<() => void>>();
let subscribers = new Map<string, number>();

const notify = (key: Key) => {
  listeners.get(serialize(key))?.forEach(listener => listener());
};

const isPrefix = (prefix: Key, key: Key) =>
  prefix.length <= key.length && prefix.every((part, i) => part === key[i]);

/** Ambil data: pakai cache bila masih segar, bagikan request yang sedang berjalan (deduplikasi). */
export function fetchQuery<T>(query: Query<T>): Promise<T> {
  const id = serialize(query.key);
  const entry = cache.get(id);

  if (entry?.promise) return entry.promise as Promise<T>;

  if (entry && entry.data !== undefined && query.staleTime !== undefined) {
    if (Date.now() - entry.updatedAt < query.staleTime) return Promise.resolve(entry.data as T);
  }

  const controller = new AbortController();
  const target: Entry = entry ?? { key: query.key, updatedAt: 0 };
  target.key = query.key;
  target.controller = controller;
  const promise = query.fn(controller.signal).then(
    data => {
      target.data = data;
      target.updatedAt = Date.now();
      target.promise = undefined;
      target.controller = undefined;
      notify(query.key);
      return data;
    },
    error => {
      target.promise = undefined;
      target.controller = undefined;
      throw error;
    },
  );
  target.promise = promise;
  cache.set(id, target);
  return promise;
}

/** Daftarkan pemakai key. Kembalikan fungsi unsubscribe; batalkan request bila pemakai terakhir pergi. */
export function subscribe(key: Key, listener: () => void): () => void {
  const id = serialize(key);
  const set = listeners.get(id) ?? new Set();
  set.add(listener);
  listeners.set(id, set);
  subscribers.set(id, (subscribers.get(id) ?? 0) + 1);

  return () => {
    set.delete(listener);
    const remaining = (subscribers.get(id) ?? 1) - 1;
    subscribers.set(id, remaining);
    if (remaining > 0) return;
    const entry = cache.get(id);
    entry?.controller?.abort();
    entry && (entry.controller = undefined);
  };
}

/** Isi cache langsung (mis. dari jawaban mutasi) dan beri tahu subscriber. */
export function setQueryData(key: Key, data: unknown): void {
  const id = serialize(key);
  const entry = cache.get(id);
  if (entry) {
    entry.data = data;
    entry.updatedAt = Date.now();
  } else {
    cache.set(id, { key, data, updatedAt: Date.now() });
  }
  notify(key);
}

/** Tandai basi semua entry yang key-nya diawali `prefix` (dibandingkan per elemen) dan beri tahu subscriber. */
export function invalidate(prefix: Key): void {
  for (const entry of cache.values()) {
    if (isPrefix(prefix, entry.key)) {
      entry.updatedAt = 0;
      notify(entry.key);
    }
  }
}

/** Untuk test: kosongkan cache. */
export function __resetCache(): void {
  cache = new Map();
  listeners = new Map();
  subscribers = new Map();
}
