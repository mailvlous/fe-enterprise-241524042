export interface ProblemDetails {
  type?: string;
  title: string;
  status?: number;
  detail?: string;
  errors?: { field: string; message: string }[];
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly requestId: string,
    public readonly problem?: ProblemDetails,
  ) {
    super(problem?.title ?? `HTTP ${status}`);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  signal?: AbortSignal;
  headers?: Record<string, string>;
}

function resolve(url: string): string {
  // Di browser dan jsdom, URL relatif diselesaikan terhadap origin halaman.
  return new URL(url, globalThis.location?.href ?? 'http://localhost').toString();
}

async function request<T>(method: string, url: string, body: unknown, opts: RequestOptions = {}): Promise<T> {
  const requestId = crypto.randomUUID();
  const res = await fetch(resolve(url), {
    method,
    signal: opts.signal,
    headers: {
      Accept: 'application/json',
      'X-Request-Id': requestId,
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...opts.headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const responseId = res.headers.get('X-Request-Id') ?? requestId;
  const text = await res.text();
  const json: unknown = text ? JSON.parse(text) : undefined;
  if (!res.ok) {
    const problem = json && typeof json === 'object' && 'title' in json ? (json as ProblemDetails) : undefined;
    throw new ApiError(res.status, responseId, problem);
  }
  return json as T;
}

export const http = {
  get: <T>(url: string, opts?: RequestOptions) => request<T>('GET', url, undefined, opts),
  post: <T>(url: string, body: unknown, opts?: RequestOptions) => request<T>('POST', url, body ?? {}, opts),
};
