// src/lib/api.ts
// Fast, deduplicated, cache-aware authenticated fetch helper for all portals

interface CachedEntry {
  body: string;
  status: number;
  statusText: string;
  contentType: string;
  expiresAt: number;
}

const responseCache = new Map<string, CachedEntry>();
const inFlightRequests = new Map<string, Promise<CachedEntry>>();

const PUBLIC_TTL_MS = 60_000; // 60s for public school settings/footer/notices/stats
const PORTAL_TTL_MS = 15_000; // 15s for rapid tab-switching inside dashboards

export function clearApiCache(prefix?: string) {
  if (!prefix) {
    responseCache.clear();
    return;
  }
  responseCache.forEach((_val, key) => {
    if (key.startsWith(prefix)) {
      responseCache.delete(key);
    }
  });
}

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    const token = localStorage.getItem('sps_token');
    if (token) return token;
  } catch {}

  try {
    const match = document.cookie.match(/(?:^|;\s*)token=([^;]+)/);
    if (match) return decodeURIComponent(match[1]);
  } catch {}

  return null;
}

function buildResponse(entry: CachedEntry): Response {
  return new Response(entry.body, {
    status: entry.status,
    statusText: entry.statusText,
    headers: { 'Content-Type': entry.contentType },
  });
}

function getCacheTtl(url: string): number {
  if (url.startsWith('/api/public/')) return PUBLIC_TTL_MS;
  // Never cache login/logout/seed/upload or explicit sync queries
  if (
    url.startsWith('/api/auth/login') ||
    url.startsWith('/api/auth/logout') ||
    url.startsWith('/api/seed') ||
    url.includes('sync=true')
  ) {
    return 0;
  }
  if (url.startsWith('/api/')) return PORTAL_TTL_MS;
  return 0;
}

export async function cachedFetch(
  rawFetch: typeof fetch,
  url: string,
  options: RequestInit = {},
  bypassCache = false
): Promise<Response> {
  const method = (options.method || 'GET').toUpperCase();

  // Any write mutation immediately invalidates cached portal GET data
  if (method !== 'GET' && method !== 'HEAD') {
    clearApiCache();
    return rawFetch(url, options);
  }

  const ttl = bypassCache ? 0 : getCacheTtl(url);
  if (ttl <= 0 || typeof window === 'undefined') {
    return rawFetch(url, options);
  }

  const now = Date.now();
  const cached = responseCache.get(url);
  if (cached && cached.expiresAt > now) {
    return buildResponse(cached);
  }

  // Deduplicate simultaneous identical GET requests
  const existingPromise = inFlightRequests.get(url);
  if (existingPromise) {
    const sharedEntry = await existingPromise;
    return buildResponse(sharedEntry);
  }

  const networkPromise = (async (): Promise<CachedEntry> => {
    const res = await rawFetch(url, options);
    const body = await res.text();
    const entry: CachedEntry = {
      body,
      status: res.status,
      statusText: res.statusText,
      contentType: res.headers.get('content-type') || 'application/json',
      expiresAt: Date.now() + ttl,
    };
    if (res.ok) {
      responseCache.set(url, entry);
    }
    return entry;
  })();

  inFlightRequests.set(url, networkPromise);
  try {
    const entry = await networkPromise;
    return buildResponse(entry);
  } finally {
    inFlightRequests.delete(url);
  }
}

export async function authFetch(
  url: string,
  options: RequestInit = {},
  bypassCache = false
): Promise<Response> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (token && !headers.has('x-auth-token')) {
    headers.set('x-auth-token', token);
  }

  const rawFetch =
    typeof window !== 'undefined' && (window as any).__sps_raw_fetch
      ? (window as any).__sps_raw_fetch
      : fetch;

  return cachedFetch(
    rawFetch,
    url,
    {
      ...options,
      headers,
      credentials: options.credentials || 'include',
    },
    bypassCache
  );
}
