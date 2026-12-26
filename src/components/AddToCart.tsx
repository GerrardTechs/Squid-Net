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

  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  const isStaff = Boolean(user && user.role !== 'CUSTOMER');
  const disabled = loading || busy || stock < 1 || isStaff;

  async function add(goToCart = false) {
    if (!user) return router.push(`/login?next=${encodeURIComponent(path)}`);
    setBusy(true);
    setNote('');
    const err = await send('POST', '/items', { productId, quantity: qty });
    setOk(!err);
    setBusy(false);

    if (!err && goToCart) {
      router.push('/cart');
      return;
    }
    setNote(err ?? `${qty} item berhasil masuk keranjang!`);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        {/* Kontrol Jumlah */}
        <div className="flex items-center gap-2 rounded-lg border border-cyan-400/25 bg-[#050a14] p-1">
          <button
            type="button"
            disabled={disabled || qty <= 1}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="flex h-9 w-9 items-center justify-center rounded text-base font-bold text-slate-300 hover:bg-cyan-400/20 disabled:opacity-40"
          >
            −
          </button>
          <span className="w-8 text-center font-display text-sm font-bold text-white">{qty}</span>
          <button
            type="button"
            disabled={disabled || qty >= stock}
            onClick={() => setQty((q) => Math.min(stock, q + 1))}
            className="flex h-9 w-9 items-center justify-center rounded text-base font-bold text-slate-300 hover:bg-cyan-400/20 disabled:opacity-40"
          >
            +
          </button>
        </div>

        {/* Tambah Keranjang */}
        <button
          type="button"
          className="btn clip-tactical flex-1 !rounded-none !py-3 font-display text-xs tracking-wider"
          disabled={disabled}
          onClick={() => void add(false)}
        >
          <IconCart />
          {stock < 1 ? 'STOK HABIS' : busy ? 'MENAMBAHKAN…' : 'TAMBAH KERANJANG'}
        </button>

        {/* Beli Sekarang */}
        <button
          type="button"
          className="ghost clip-tactical !rounded-none !border-cyan-400/40 !py-3 font-display text-xs tracking-wider text-[#00e5ff]"
          disabled={disabled}
          onClick={() => void add(true)}
        >
          BELI SEKARANG
        </button>
      </div>

      {isStaff && (
        <p className="text-xs text-amber-300">
          Pembelian hanya dapat dilakukan dengan akun pelanggan (keluar dari akun Admin dulu untuk tes belanja).
        </p>
      )}

      {note && (
        <div
          role="status"
          className={`animate-fade flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
            ok
              ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
              : 'border-red-400/35 bg-red-500/15 text-red-300'
          }`}
        >
          <span>{note}</span>
          {ok && (
            <Link href="/cart" className="font-bold text-[#00e5ff] underline">
              Lihat Keranjang →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}