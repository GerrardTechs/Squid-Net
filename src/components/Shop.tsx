'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { api, rupiah } from '@/lib/api';
import { errorText, useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import { useAuthFetch } from '@/lib/useFetch';
import { SkeletonList } from './Motion';

export function CartView() {
  const { user, loading } = useAuth();
  const { cart, send } = useCart();
  const [error, setError] = useState('');

  if (loading) return <SkeletonList count={2} />;
  if (!user) {
    return (
      <div className="card mx-auto max-w-md space-y-3 py-10 text-center">
        <p className="font-bold">Masuk untuk melihat keranjang belanja.</p>
        <Link className="btn" href="/login?next=/cart">Masuk Sekarang</Link>
      </div>
    );
  }
  if (user.role !== 'CUSTOMER') {
    return <div className="card mx-auto max-w-md py-8 text-center text-sm text-muted">Keranjang hanya tersedia untuk akun pelanggan.</div>;
  }
  if (!cart) return <SkeletonList count={2} />;

  const run = async (...args: Parameters<typeof send>) => setError((await send(...args)) ?? '');

  return (
    <div className="animate-fade mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black sm:text-3xl">Keranjang Belanja</h1>
        {cart.items.length > 0 && (
          <button className="ghost text-xs text-red-500" onClick={() => run('DELETE')}>
            Kosongkan
          </button>
        )}
      </div>

      {!cart.items.length ? (
        <div className="card py-12 text-center space-y-3">
          <p className="font-bold">Keranjangmu masih kosong.</p>
          <Link className="btn" href="/shop">Jelajahi Toko Komponen</Link>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {cart.items.map((i) => (
              <div key={i.productId} className="card flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5 flex-1">
                  {i.image ? (
                    <Image src={i.image} alt={i.name} width={160} height={160} quality={90} className="size-20 shrink-0 rounded-2xl object-cover" />
                  ) : (
                    <div className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-surface-2 text-xs text-muted">No Img</div>
                  )}
                  <div className="space-y-0.5">
                    <p className="font-bold leading-snug">{i.name}</p>
                    <p className="font-black text-brand">{rupiah(i.sellingPrice)}</p>
                    {!i.isAvailable && (
                      <p className="text-xs font-semibold text-red-500">Stok tersisa {i.availableStock}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  <div className="flex items-center gap-2 rounded-xl border border-line bg-bg p-1">
                    <button className="h-8 w-8 rounded-lg font-bold hover:bg-surface disabled:opacity-40" disabled={i.quantity <= 1} onClick={() => run('PATCH', `/items/${i.productId}`, { quantity: i.quantity - 1 })}>−</button>
                    <span className="w-7 text-center text-sm font-bold">{i.quantity}</span>
                    <button className="h-8 w-8 rounded-lg font-bold hover:bg-surface" onClick={() => run('PATCH', `/items/${i.productId}`, { quantity: i.quantity + 1 })}>+</button>
                  </div>
                  <button className="ghost px-3 py-2 text-xs text-red-500" onClick={() => run('DELETE', `/items/${i.productId}`)}>
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>

          {error && <p role="alert" className="rounded-xl bg-red-500/12 px-4 py-2.5 text-sm font-semibold text-red-500">{error}</p>}

          <div className="card flex flex-wrap items-center justify-between gap-4 border-brand/30 bg-brand/5">
            <div>
              <p className="text-xs text-muted">Total Sementara</p>
              <p className="text-2xl font-black text-brand">{rupiah(cart.subtotal)}</p>
            </div>
            {cart.items.every((i) => i.isAvailable) ? (
              <Link className="btn px-6 py-3" href="/checkout">Lanjut Checkout →</Link>
            ) : (
              <p className="text-xs font-semibold text-red-500">Sesuaikan jumlah item yang melebihi stok.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function CheckoutForm() {
  const { user, loading } = useAuth();
  const { cart } = useCart();
  const [method, setMethod] = useState('PICKUP');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const attempt = useRef({ body: '', key: '' });

  if (loading) return <SkeletonList count={1} />;
  if (!user) {
    return (
      <div className="card mx-auto max-w-md space-y-3 py-10 text-center">
        <p className="font-bold">Masuk terlebih dahulu untuk checkout.</p>
        <Link className="btn" href="/login?next=/checkout">Masuk</Link>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const customerDetails = Object.fromEntries(
      ['fullName', 'phoneNumber', 'email', 'address', 'notes']
        .map((k) => [k, String(f.get(k) ?? '').trim()])
        .filter(([, v]) => v)
    );
    const body = JSON.stringify({ shippingMethod: method, customerDetails });
    if (attempt.current.body !== body) attempt.current = { body, key: crypto.randomUUID() };
    setBusy(true);
    setError('');
    try {
      const r = await api<{ midtransRedirectUrl: string }>('/api/checkout', {
        method: 'POST',
        body,
        headers: { 'Idempotency-Key': attempt.current.key },
      });
      if (r.success) return location.assign(r.data.midtransRedirectUrl);
      setError(errorText(r));
    } catch {
      setError('Koneksi terputus. Tekan Bayar lagi.');
    }
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="animate-fade card mx-auto max-w-xl space-y-4 p-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-brand">Pembayaran Aman Midtrans</p>
        <h1 className="text-2xl font-black">Checkout Pesanan</h1>
      </div>

      <label className="block space-y-1 text-xs font-semibold text-muted">
        Metode Pengambilan / Pengiriman
        <select className="field" value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="PICKUP">Ambil Langsung di Toko SQUID.NET</option>
          <option value="MANUAL_SHIPPING">Dikirim via Kurir</option>
        </select>
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-semibold text-muted">
          Nama Lengkap
          <input className="field" name="fullName" required defaultValue={user.name} />
        </label>
        <label className="space-y-1 text-xs font-semibold text-muted">
          No. WhatsApp
          <input className="field" name="phoneNumber" required defaultValue={user.phoneNumber ?? ''} placeholder="08xxxxxxxxxx" />
        </label>
      </div>

      <label className="block space-y-1 text-xs font-semibold text-muted">
        Email (Opsional)
        <input className="field" name="email" type="email" placeholder="untuk bukti transaksi" />
      </label>

      {method === 'MANUAL_SHIPPING' && (
        <label className="block space-y-1 text-xs font-semibold text-muted">
          Alamat Lengkap Pengiriman
          <textarea className="field" name="address" required minLength={10} rows={3} placeholder="Jalan, RT/RW, Kecamatan, Kota..." />
        </label>
      )}

      <label className="block space-y-1 text-xs font-semibold text-muted">
        Catatan (Opsional)
        <textarea className="field" name="notes" rows={2} placeholder="Catatan tambahan untuk toko" />
      </label>

      <div className="rounded-2xl bg-bg p-4">
        <div className="flex items-center justify-between font-black">
          <span>Subtotal</span>
          <span className="text-lg text-brand">{rupiah(cart?.subtotal ?? 0)}</span>
        </div>
        {method === 'MANUAL_SHIPPING' && (
          <p className="mt-1 text-xs text-muted">Ongkir flat ditambahkan di halaman pembayaran.</p>
        )}
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-500/12 px-3.5 py-2.5 text-xs font-semibold text-red-500">{error}</p>}

      <button className="btn w-full py-3" disabled={busy || !cart?.items.length}>
        {busy ? 'Menghubungkan Midtrans…' : 'Bayar Sekarang'}
      </button>
    </form>
  );
}

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  shippingCost: number;
  courierName: string | null;
  trackingNumber: string | null;
  midtransRedirectUrl: string | null;
  items: { productId: string; productName: string; quantity: number; sellingPrice: number; serialNumbers: string[] }[];
};

const STATUS: Record<string, string> = {
  PENDING_PAYMENT: 'Menunggu Pembayaran',
  PAID: 'Dibayar',
  PACKING: 'Dikemas',
  SHIPPED: 'Dikirim',
  READY_FOR_PICKUP: 'Siap Diambil',
  COMPLETED: 'Selesai',
  EXPIRED: 'Kedaluwarsa',
  CANCELLED: 'Dibatalkan',
};

export function OrderList() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const { data, loading, error } = useAuthFetch<Order[]>(`/api/orders/me?page=${page}&limit=10${status ? `&status=${status}` : ''}`);

  return (
    <div className="animate-fade space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black sm:text-3xl">Pesanan Saya</h1>
          <p className="text-sm text-muted">Riwayat pembelian komponen dan info nomor resi.</p>
        </div>
        <select className="field max-w-xs" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">Semua status</option>
          {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {error && <p className="card text-sm text-red-500">{error}</p>}
      {loading && !data ? (
        <SkeletonList count={3} />
      ) : !data?.length ? (
        <div className="card py-10 text-center space-y-3">
          <p className="font-bold">Belum ada pesanan.</p>
          <Link href="/shop" className="btn">Mulai Belanja</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((o) => (
            <Link key={o.id} href={`/orders/${o.id}`} className="card card-hover flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-black">{o.orderNumber}</p>
                <p className="text-sm font-bold text-brand">{rupiah(o.totalAmount)}</p>
              </div>
              <span className="badge bg-brand/12 text-brand">{STATUS[o.status] ?? o.status}</span>
            </Link>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <button className="ghost" disabled={page === 1} onClick={() => setPage(page - 1)}>Sebelumnya</button>
        <button className="ghost" disabled={(data?.length ?? 0) < 10} onClick={() => setPage(page + 1)}>Berikutnya</button>
      </div>
    </div>
  );
}

export function OrderDetail({ id }: { id: string }) {
  const { data: o, loading, error, setError, load } = useAuthFetch<Order>(`/api/orders/${id}`);
  const [busy, setBusy] = useState(false);

  if (loading && !o) return <SkeletonList count={2} />;
  if (!o) return <p className="card text-red-500">{error || 'Pesanan tidak ditemukan.'}</p>;

  async function cancel() {
    if (!confirm('Batalkan pesanan ini?')) return;
    setBusy(true);
    try {
      const r = await api(`/api/orders/${id}/cancel`, { method: 'POST', body: '{}' });
      setError(r.success ? '' : errorText(r));
      await load();
    } catch {
      setError('Server tidak bisa dihubungi.');
    }
    setBusy(false);
  }

  return (
    <div className="animate-fade mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/orders" className="text-xs font-bold text-brand hover:underline">← Kembali ke Pesanan</Link>
          <h1 className="mt-1 text-2xl font-black">{o.orderNumber}</h1>
        </div>
        <span className="badge bg-brand/12 px-3 py-1 text-xs text-brand">{STATUS[o.status] ?? o.status}</span>
      </div>

      <div className="card space-y-3">
        {o.items.map((i) => (
          <div key={i.productId} className="space-y-0.5">
            <p className="flex justify-between gap-3 text-sm">
              <span>{i.productName} × {i.quantity}</span>
              <b>{rupiah(i.sellingPrice * i.quantity)}</b>
            </p>
            {i.serialNumbers.length > 0 && (
              <p className="text-xs text-muted">Serial Number: {i.serialNumbers.join(', ')}</p>
            )}
          </div>
        ))}
        <p className="flex justify-between border-t border-line pt-2 text-sm">
          <span>Ongkir</span><span>{rupiah(o.shippingCost)}</span>
        </p>
        <p className="flex justify-between border-t border-line pt-2 text-lg font-black">
          <span>Total</span><span className="text-brand">{rupiah(o.totalAmount)}</span>
        </p>
      </div>

      {o.trackingNumber && (
        <div className="card text-sm">
          Pengiriman: <b>{o.courierName}</b> · Resi: <b className="text-brand">{o.trackingNumber}</b>
        </div>
      )}

      {error && <p role="alert" className="rounded-xl bg-red-500/12 px-4 py-2.5 text-sm font-semibold text-red-500">{error}</p>}

      <div className="flex flex-wrap gap-3">
        {o.status === 'PENDING_PAYMENT' && (
          <>
            {o.midtransRedirectUrl && <a className="btn" href={o.midtransRedirectUrl}>Bayar Sekarang</a>}
            <button className="ghost text-red-500" disabled={busy} onClick={cancel}>Batalkan Pesanan</button>
          </>
        )}
        <button className="ghost" onClick={() => void load()}>Muat Ulang Status</button>
      </div>
    </div>
  );
}
