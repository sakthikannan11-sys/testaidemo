export type QaRequestOptions = {
  latencyMs: number;
  randomErrors: boolean;
  persona?: string | null;
  token?: string | null;
  forceError?: boolean;
};

export class ApiError extends Error {
  status: number;
  code?: string;
  fields?: Record<string, string>;
  field?: string;

  constructor(
    message: string,
    status: number,
    payload?: { code?: string; fields?: Record<string, string>; field?: string },
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = payload?.code;
    this.fields = payload?.fields;
    this.field = payload?.field;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function applyQaHeaders(headers: Headers, qa: QaRequestOptions) {
  if (qa.latencyMs > 0) headers.set('x-testaidemo-latency', String(qa.latencyMs));
  if (qa.randomErrors) headers.set('x-testaidemo-random-errors', '1');
  if (qa.forceError) headers.set('x-testaidemo-force-error', '1');
  if (qa.persona) headers.set('x-testaidemo-persona', qa.persona);
  if (qa.token) headers.set('Authorization', `Bearer ${qa.token}`);
}

export async function fetchJson<T>(input: string, init: RequestInit = {}, qa: QaRequestOptions): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  applyQaHeaders(headers, qa);

  let response: Response;
  try {
    response = await fetch(input, { ...init, headers, cache: 'no-store' });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError('We could not reach the server.', 0, { code: 'NETWORK' });
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }

  if (!response.ok) {
    const payload = isRecord(data) ? data : {};
    const fields = isRecord(payload.fields)
      ? Object.fromEntries(
          Object.entries(payload.fields).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
        )
      : undefined;
    const message = typeof payload.error === 'string' ? payload.error : `Request failed (${response.status}).`;
    throw new ApiError(message, response.status, {
      code: typeof payload.code === 'string' ? payload.code : undefined,
      fields,
      field: typeof payload.field === 'string' ? payload.field : undefined,
    });
  }

  return data as T;
}
