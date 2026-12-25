'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import { errorText, useAuth } from './auth';

export function useAuthFetch<T>(path: string, enabled = true) {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<T | null>(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!enabled) return;
    setFetching(true);
    setError('');
    try {
      const r = await api<T>(path);
      if (r.success) setData(r.data);
      else setError(errorText(r));
    } catch {
      setError('Server tidak bisa dihubungi. Coba muat ulang.');
    } finally {
      setFetching(false);
    }
  }, [path, enabled]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      location.replace(`/login?next=${encodeURIComponent(location.pathname)}`);
      return;
    }
    if (enabled) void load();
  }, [user, authLoading, enabled, load]);

  return { data, loading: authLoading || fetching, error, setError, load };
}
