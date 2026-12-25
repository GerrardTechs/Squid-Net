'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';

function defaultTarget(role?: string) {
  if (role === 'ADMIN') return '/admin';
  if (role === 'TEKNISI') return '/admin/tickets';
  if (role === 'STAFF_GUDANG') return '/admin/orders';
  return '/';
}

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { user, submit } = useAuth();
  const router = useRouter();
  const raw = useSearchParams().get('next') ?? '/';
  const next = /^\/(?![/\\])/.test(raw) ? raw : '/';
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const reg = mode === 'register';

  useEffect(() => {
    if (!done || !user) return;
    router.replace(next !== '/' ? next : defaultTarget(user.role));
  }, [done, user, next, router]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const body = Object.fromEntries(
      [...new FormData(e.currentTarget)].filter(([, v]) => v !== '')
    );
    const message = await submit(mode, body);
    setBusy(false);
    if (message) setError(message);
    else setDone(true);
  }

  return (
    <div className="animate-slide-up mx-auto max-w-md py-6 sm:py-10">
      <form onSubmit={onSubmit} className="card space-y-5 p-6 sm:p-8">
        <div className="space-y-1">
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand">SQUID.NET Account</p>
          <h1 className="text-2xl font-black">{reg ? 'Buat Akun Baru' : 'Selamat Datang Kembali'}</h1>
          <p className="text-sm text-muted">
            {reg
              ? 'Daftar untuk booking servis online dan belanja komponen bergaransi.'
              : 'Masuk untuk melacak servis, pesanan, atau akses operasional.'}
          </p>
        </div>

        <div className="space-y-3">
          {reg && (
            <label className="block space-y-1 text-xs font-semibold text-muted">
              Nama Lengkap
              <input className="field" name="name" placeholder="Nama lengkap kamu" required minLength={2} />
            </label>
          )}
          <label className="block space-y-1 text-xs font-semibold text-muted">
            Email
            <input className="field" name="email" type="email" placeholder="nama@email.com" required />
          </label>
          <label className="block space-y-1 text-xs font-semibold text-muted">
            Password
            <input
              className="field"
              name="password"
              type="password"
              placeholder={reg ? 'Minimal 8 karakter (huruf & angka)' : 'Masukkan password'}
              required
            />
          </label>
          {reg && (
            <label className="block space-y-1 text-xs font-semibold text-muted">
              No. WhatsApp (Opsional)
              <input className="field" name="phoneNumber" placeholder="08xxxxxxxxxx" />
            </label>
          )}
        </div>

        {error && (
          <p role="alert" className="animate-fade rounded-xl bg-red-500/12 px-3.5 py-2.5 text-xs font-semibold text-red-500">
            {error}
          </p>
        )}

        <button className="btn w-full py-3" disabled={busy}>
          {busy ? 'Memproses…' : reg ? 'Daftar Sekarang' : 'Masuk'}
        </button>

        <p className="text-center text-sm text-muted">
          {reg ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
          <Link
            className="font-bold text-brand hover:underline"
            href={`${reg ? '/login' : '/register'}?next=${encodeURIComponent(next)}`}
          >
            {reg ? 'Masuk di sini' : 'Daftar gratis'}
          </Link>
        </p>
      </form>
    </div>
  );
}
