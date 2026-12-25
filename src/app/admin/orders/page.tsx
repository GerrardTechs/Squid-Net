'use client';
import { useState } from 'react';
import { StatusBanner, useAction } from '@/components/admin/common';
import { IconSearch } from '@/components/Icons';
import { SkeletonList } from '@/components/Motion';
import { api, rupiah } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useAuthFetch } from '@/lib/useFetch';

type Item = {
  productId: string;
  productName: string;
  quantity: number;
  requiresSerialNumber?: boolean;
  serialNumbers?: string[];
};

type Order = {
  id?: string;
  _id?: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  shippingMethod: string;
  items?: Item[];
  customerDetails?: {
    fullName?: string;
    phoneNumber?: string;
    address?: string;
    notes?: string;
  };
  trackingNumber?: string | null;
  courierName?: string | null;
  paymentReview?: { required?: boolean; reason?: string };
  refundStatus?: string | null;
};

const STATUSES = [
  'PENDING_PAYMENT',
  'PAID',
  'PACKING',
  'SHIPPED',
  'READY_FOR_PICKUP',
  'COMPLETED',
  'EXPIRED',
  'CANCELLED',
];

function extractOrders(raw: unknown): Order[] {
  if (Array.isArray(raw)) return raw as Order[];
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.items)) return obj.items as Order[];
    if (Array.isArray(obj.orders)) return obj.orders as Order[];
  }
  return [];
}

export default function AdminOrdersPage() {
  const [status, setStatus] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [needsReview, setNeedsReview] = useState(false);
  const [page, setPage] = useState(1);
  const [snQuery, setSnQuery] = useState('');
  const [snResult, setSnResult] = useState<string | null>(null);

  const params = new URLSearchParams({ page: String(page), limit: '10' });
  if (status) params.set('status', status);
  if (orderNumber.trim()) params.set('orderNumber', orderNumber.trim());
  if (needsReview) params.set('needsReview', 'true');

  const { data, loading, error, load } = useAuthFetch<unknown>(`/api/orders?${params}`);
  const { run, busy, note, clearNote } = useAction(load);
  const { user } = useAuth();

  const orders = extractOrders(data);

  function fulfil(e: React.FormEvent<HTMLFormElement>, o: Order) {
    e.preventDefault();
    const oid = o.id ?? o._id;
    if (!oid) return;
    const f = new FormData(e.currentTarget);
    const serials = (o.items ?? [])
      .filter((i) => i.requiresSerialNumber)
      .map((i) => ({
        productId: i.productId,
        serialNumbers: String(f.get(i.productId) ?? '')
          .split(/[\n,]+/)
          .map((s) => s.trim())
          .filter(Boolean),
      }));

    void run(
      `/api/orders/${oid}/status`,
      'PATCH',
      o.shippingMethod === 'PICKUP'
        ? { status: 'READY_FOR_PICKUP', serials }
        : {
            status: 'SHIPPED',
            serials,
            courierName: String(f.get('courierName') ?? ''),
            trackingNumber: String(f.get('trackingNumber') ?? ''),
          },
      'Status pesanan diperbarui ✓'
    );
  }

  async function lookupSerial(e: React.FormEvent) {
    e.preventDefault();
    if (!snQuery.trim()) return;
    setSnResult('Mencari…');
    try {
      const r = await api<Order>(`/api/orders/serial/${encodeURIComponent(snQuery.trim())}`);
      if (r.success && r.data) {
        setSnResult(
          `Ditemukan di Order ${r.data.orderNumber} (${r.data.customerDetails?.fullName ?? '-'} · ${r.data.status})`
        );
      } else {
        setSnResult(r.message || 'Serial number tidak ditemukan.');
      }
    } catch {
      setSnResult('Gagal menghubungi server.');
    }
  }

  return (
    <div className="animate-fade space-y-5">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Operasional Toko</p>
        <h1 className="text-2xl font-black sm:text-3xl">Manajemen Pesanan</h1>
      </div>

      {/* Filter & Lacak Serial */}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="card grid gap-2.5 sm:grid-cols-2">
          <div className="relative">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              className="field !pl-9 text-xs"
              placeholder="Cari nomor order..."
              value={orderNumber}
              onChange={(e) => {
                setOrderNumber(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <select
            className="field text-xs"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua status</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-xs font-semibold sm:col-span-2">
            <input
              type="checkbox"
              checked={needsReview}
              onChange={(e) => {
                setNeedsReview(e.target.checked);
                setPage(1);
              }}
              className="size-4 accent-brand"
            />
            Hanya yang butuh Payment Review
          </label>
        </div>

        <form onSubmit={lookupSerial} className="card space-y-2">
          <p className="text-xs font-bold text-muted">Lacak Garansi / Serial Number Order</p>
          <div className="flex gap-2">
            <input
              className="field text-xs"
              value={snQuery}
              onChange={(e) => setSnQuery(e.target.value)}
              placeholder="Masukkan S/N produk..."
            />
            <button className="ghost shrink-0 text-xs">Lacak</button>
          </div>
          {snResult && <p className="text-xs font-semibold text-brand">{snResult}</p>}
        </form>
      </div>

      <StatusBanner note={note} error={error} onClear={clearNote} />

      {loading && !data ? (
        <SkeletonList count={3} />
      ) : !orders.length ? (
        <div className="card py-10 text-center text-sm text-muted">Tidak ada pesanan sesuai filter.</div>
      ) : (
        <div className="space-y-4">
          {orders.map((o, idx) => {
            const oid = o.id ?? o._id ?? `${o.orderNumber}-${idx}`;
            const items = o.items ?? [];
            const customer = o.customerDetails ?? {};
            return (
              <div key={oid} className="card space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-black">{o.orderNumber}</span>
                      <span className="badge bg-brand/12 text-brand">{o.status}</span>
                      <span className="badge bg-surface-2 text-muted">{o.shippingMethod}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {customer.fullName ?? '-'} · {customer.phoneNumber ?? '-'}
                      {customer.address && ` · ${customer.address}`}
                      {customer.notes && ` (${customer.notes})`}
                    </p>
                  </div>
                  <p className="text-base font-black text-brand">{rupiah(o.totalAmount)}</p>
                </div>

                <div className="space-y-1 rounded-2xl bg-bg p-3 text-xs sm:text-sm">
                  {items.map((i, itemIdx) => {
                    const sns = i.serialNumbers ?? [];
                    return (
                      <p key={`${i.productId}-${itemIdx}`} className="flex flex-wrap justify-between gap-2">
                        <span>
                          {i.productName} × <b>{i.quantity}</b>
                        </span>
                        {sns.length > 0 && (
                          <span className="text-xs text-muted">S/N: {sns.join(', ')}</span>
                        )}
                      </p>
                    );
                  })}
                  {o.trackingNumber && (
                    <p className="pt-1 text-xs font-bold text-brand">
                      Resi ({o.courierName ?? '-'}): {o.trackingNumber}
                    </p>
                  )}
                </div>

                {o.paymentReview?.required && (
                  <p className="rounded-xl bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-500">
                    Perlu ditinjau: {o.paymentReview.reason ?? 'Cek pembayaran di Midtrans'}
                  </p>
                )}

                {o.status === 'PACKING' && (
                  <form className="space-y-2.5 rounded-2xl border border-line p-3.5" onSubmit={(e) => fulfil(e, o)}>
                    {items
                      .filter((i) => i.requiresSerialNumber)
                      .map((i) => (
                        <textarea
                          key={i.productId}
                          className="field text-xs"
                          name={i.productId}
                          required
                          rows={2}
                          placeholder={`Masukkan ${i.quantity} serial number untuk ${i.productName} (pisahkan baris/koma)`}
                        />
                      ))}
                    {o.shippingMethod === 'MANUAL_SHIPPING' && (
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input className="field text-xs" name="courierName" required placeholder="Nama kurir (JNE/J&T/dll)" />
                        <input className="field text-xs" name="trackingNumber" required placeholder="Nomor resi" />
                      </div>
                    )}
                    <button className="btn py-2 text-xs" disabled={busy}>
                      {o.shippingMethod === 'PICKUP' ? 'Tandai Siap Diambil' : 'Kirim Pesanan'}
                    </button>
                  </form>
                )}

                <div className="flex flex-wrap gap-2">
                  {o.status === 'PAID' && (
                    <button
                      className="btn py-1.5 text-xs"
                      disabled={busy}
                      onClick={() => run(`/api/orders/${oid}/status`, 'PATCH', { status: 'PACKING' })}
                    >
                      Mulai Kemas
                    </button>
                  )}
                  {['SHIPPED', 'READY_FOR_PICKUP'].includes(o.status) && (
                    <button
                      className="btn py-1.5 text-xs"
                      disabled={busy}
                      onClick={() =>
                        confirm('Tandai pesanan selesai?') &&
                        run(`/api/orders/${oid}/status`, 'PATCH', { status: 'COMPLETED' })
                      }
                    >
                      Tandai Selesai
                    </button>
                  )}
                  {user?.role === 'ADMIN' && ['PAID', 'PACKING'].includes(o.status) && (
                    <button
                      className="ghost py-1.5 text-xs text-red-500"
                      disabled={busy}
                      onClick={() =>
                        confirm('Batalkan? Stok kembali, refund dilakukan manual di Midtrans.') &&
                        run(`/api/orders/${oid}/cancel`, 'POST', { note: 'Dibatalkan admin' })
                      }
                    >
                      Batalkan Order
                    </button>
                  )}
                  {user?.role === 'ADMIN' && (o.paymentReview?.required || o.refundStatus === 'PENDING') && (
                    <button
                      className="ghost py-1.5 text-xs"
                      disabled={busy}
                      onClick={() =>
                        confirm('Refund sudah dilakukan di Midtrans?') &&
                        run(`/api/orders/${oid}/payment-review`, 'PATCH', {
                          note: 'Refund selesai',
                          refundStatus: 'DONE',
                        })
                      }
                    >
                      Tandai Refund Selesai
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-2">
        <button className="ghost" disabled={page === 1} onClick={() => setPage(page - 1)}>
          ← Sebelumnya
        </button>
        <span className="px-2 text-xs font-semibold text-muted">Halaman {page}</span>
        <button className="ghost" disabled={orders.length < 10} onClick={() => setPage(page + 1)}>
          Berikutnya →
        </button>
      </div>
    </div>
  );
}