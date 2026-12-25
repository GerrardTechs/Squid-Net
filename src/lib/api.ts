export const API = process.env.NEXT_PUBLIC_API_URL ?? 'https://squid-net-be.onrender.com';

export interface Res<T> {
  success: boolean;
  message: string;
  data: T;
  meta: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    errors?: { field: string; message: string }[];
  } | null;
  errorCode: string | null;
}

let token: string | null = null;
let refreshing: Promise<boolean> | null = null;

const locked = <T,>(fn: () => Promise<T>): Promise<T> =>
  typeof navigator !== 'undefined' && navigator.locks
    ? (navigator.locks.request('sqn-refresh', fn) as Promise<T>)
    : fn();

export const setToken = (t: string | null) => {
  token = t;
};

export function refresh() {
  refreshing ??= locked(() =>
    fetch(`${API}/api/auth/refresh`, { method: 'POST', credentials: 'include' })
  )
    .then(async (r) => {
      token = r.ok ? (await r.json()).data.accessToken : null;
      return r.ok;
    })
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

export async function api<T>(path: string, init: RequestInit = {}, retry = true): Promise<Res<T>> {
  const res = await fetch(API + path, {
    ...init,
    credentials: 'include',
    headers: {
      ...(!(init.body instanceof FormData) && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...init.headers,
    },
  });
  if (res.status === 401 && retry && !path.startsWith('/api/auth/') && (await refresh())) {
    return api<T>(path, init, false);
  }
  return res.json();
}

export async function getPublic<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(API + path, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(10000),
    });
    return res.ok ? ((await res.json()) as Res<T>).data : null;
  } catch {
    return null;
  }
}

export const rupiah = (n: number) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;
