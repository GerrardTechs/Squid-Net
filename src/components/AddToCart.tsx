'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import { IconCart } from './Icons';

export function AddToCart({ productId, stock }: { productId: string; stock: number }) {
  const { user, loading } = useAuth();
  const { send } = useCart();
  const router = useRouter();
  const path = usePathname();
  const [note, setNote] = useState('');
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  async function add() {
    if (!user) return router.push(`/login?next=${encodeURIComponent(path)}`);
    setBusy(true);
    setNote('');
    const err = await send('POST', '/items', { productId, quantity: 1 });
    setOk(!err);
    setNote(err ?? 'Berhasil masuk keranjang!');
    setBusy(false);
  }

  const isStaff = Boolean(user && user.role !== 'CUSTOMER');

  return (
    <div className="space-y-2.5 pt-2">
      <button
        type="button"
        className="btn w-full py-3"
        disabled={loading || busy || stock < 1 || isStaff}
        onClick={add}
      >
        <IconCart />
        {stock < 1 ? 'Stok Habis' : busy ? 'Menambahkan…' : 'Tambah ke Keranjang'}
      </button>

      {isStaff && (
        <p className="text-xs text-muted">Pembelian hanya dapat dilakukan dengan akun pelanggan.</p>
      )}

      {note && (
        <div
          role="status"
          className={`animate-fade flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
            ok ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400' : 'bg-red-500/12 text-red-500'
          }`}
        >
          <span>{note}</span>
          {ok && (
            <Link href="/cart" className="underline">
              Lihat Keranjang →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
