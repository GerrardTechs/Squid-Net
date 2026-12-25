'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { api, refresh, setToken } from './api';

export type User = {
  id: string;
  name: string;
  email?: string;
  phoneNumber: string | null;
  role: 'CUSTOMER' | 'STAFF_GUDANG' | 'TEKNISI' | 'ADMIN' | string;
};

type Ctx = {
  user: User | null;
  loading: boolean;
  submit: (path: 'login' | 'register', body: object) => Promise<string | null>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<Ctx | null>(null);
export const useAuth = () => useContext(AuthContext)!;

export const errorText = (r: {
  message: string;
  meta: { errors?: { field: string; message: string }[] } | null;
}) => r.meta?.errors?.map((e) => `${e.field}: ${e.message}`).join(' · ') || r.message;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    refresh()
      .then(async (ok) => {
        if (ok) {
          const me = await api<User>('/api/auth/me');
          if (me.success) setUser(me.data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const submit: Ctx['submit'] = async (path, body) => {
    try {
      const r = await api<{ user: User; accessToken: string }>(`/api/auth/${path}`, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      if (!r.success) return errorText(r);
      setToken(r.data.accessToken);
      setUser(r.data.user);
      return null;
    } catch {
      return 'Server tidak bisa dihubungi. Coba beberapa saat lagi.';
    }
  };

  const logout = async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => null);
    setToken(null);
    setUser(null);
    location.assign('/');
  };

  return (
    <AuthContext.Provider value={{ user, loading, submit, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
