import { getRepositoryConfig } from '../config';

export class RepositoryApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.name = 'RepositoryApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

export function buildApiUrl(
  path: string,
  query?: ApiRequestOptions['query'],
  baseUrlOverride?: string
): string {
  const base = (baseUrlOverride ?? getRepositoryConfig().apiBaseUrl).replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const full = `${base}${cleanPath}`;

  if (!query) return full;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  }
  const qs = params.toString();
  return qs ? `${full}?${qs}` : full;
}

/**
 * Typed HTTP client prepared for Cloudflare Workers / Pages Functions D1 endpoints.
 */
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const {
    method = 'GET',
    query,
    body,
    headers = {},
    signal,
    baseUrl,
    fetchImpl = fetch,
  } = options;

  const url = buildApiUrl(path, query, baseUrl);
  const requestHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...headers,
  };

  let serializedBody: string | undefined;
  if (body !== undefined && method !== 'GET') {
    requestHeaders['Content-Type'] = 'application/json';
    serializedBody = JSON.stringify(body);
  }

  const response = await fetchImpl(url, {
    method,
    headers: requestHeaders,
    body: serializedBody,
    credentials: 'include',
    signal,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json().catch(() => null) : await response.text().catch(() => '');

  if (!response.ok) {
    const errObj = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : null;
    const message =
      (errObj && typeof errObj.message === 'string' && errObj.message) ||
      (errObj && typeof errObj.error === 'string' && errObj.error) ||
      `Request failed with status ${response.status}`;
    const code = errObj && typeof errObj.code === 'string' ? errObj.code : undefined;
    throw new RepositoryApiError(message, response.status, code, payload);
  }

  return payload as T;
}
