'use client';
import { useState } from 'react';
import { StatusBanner, useAction } from '@/components/admin/common';
import { SkeletonList } from '@/components/Motion';
import { api, rupiah } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useAuthFetch } from '@/lib/useFetch';

type Part = { productId: string; productName: string; quantity: number; requiresSerialNumber?: boolean };
type Ticket = {
  id: string;
  ticketNumber: string;
  status: string;
  serviceName: string;
  complaint: string;
  customerDetails: { fullName: string; phoneNumber: string };
  device: { brand: string; model: string };
  diagnosis: string | null;
  laborCost: number;
  parts: Part[];
  amountDue: number;
  paidAt: string | null;
  paymentReview?: { required: boolean; reason?: string };
};

type Run = ReturnType<typeof useAction>['run'];
const STATUSES = ['BOOKED', 'RECEIVED', 'DIAGNOSING', 'WAITING_APPROVAL', 'IN_PROGRESS', 'READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED'];

function QuoteForm({ t, run, busy }: { t: Ticket; run: Run; busy: boolean }) {
  const [parts, setParts] = useState<Part[]>(t.parts);
  const [found, setFound] = useState<{ id: string; name: string; sellingPrice: number }[]>([]);

  async function search(q: string) {
    if (q.length < 2) return setFound([]);
    const r = await api<typeof found>(`/api/products?limit=5&search=${encodeURIComponent(q)}`).catch(() => null);
    setFound(r?.data ?? []);
  }

  return (
    <form
      className="space-y-2.5 rounded-2xl border border-line bg-bg p-4"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        void run(
          `/api/service-tickets/${t.id}/quote`,
          'PUT',
          {
            diagnosis: String(f.get('diagnosis')),
            laborCost: Number(f.get('laborCost')),
            parts: parts.map(({ productId, quantity }) => ({ productId, quantity })),
          },
          'Quote berhasil dikirim ke pelanggan ✓'
        );
      }}
    >
      <p className="text-xs font-extrabold uppercase tracking-wider text-brand">Form Diagnosa &amp; Quote</p>
      <textarea className="field text-xs" name="diagnosis" required minLength={5} rows={2} defaultValue={t.diagnosis ?? ''} placeholder="Hasil diagnosa teknisi..." />
      <input className="field text-xs" name="laborCost" type="number" min={0} required defaultValue={t.laborCost || ''} placeholder="Biaya jasa (Rp)" />
      <input className="field text-xs" placeholder="Cari sparepart untuk ditambahkan…" onChange={(e) => void search(e.target.value)} />

      {found.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {found.map((p) => (
            <button
              type="button"
              key={p.id}
              className="ghost py-1 text-xs"
              onClick={() => {
                if (!parts.some((x) => x.productId === p.id)) {
                  setParts([...parts, { productId: p.id, productName: p.name, quantity: 1 }]);
                }
                setFound([]);
              }}
            >
              + {p.name} ({rupiah(p.sellingPrice)})
            </button>
          ))}
        </div>
      )}

      {parts.map((p) => (
        <div key={p.productId} className="flex items-center gap-2 rounded-xl bg-surface px-3 py-2 text-xs">
          <span className="flex-1 font-semibold">{p.productName}</span>
          <input
            className="field !w-16 py-1 text-center text-xs"
            type="number"
            min={1}
            max={20}
            value={p.quantity}
            onChange={(e) => setParts(parts.map((x) => (x.productId === p.productId ? { ...x, quantity: Number(e.target.value) } : x)))}
          />
          <button type="button" className="font-bold text-red-500" onClick={() => setParts(parts.filter((x) => x.productId !== p.productId))}>
            Hapus
          </button>
        </div>
      ))}

      <button className="btn py-2 text-xs" disabled={busy}>Kirim Quote ke Customer</button>
    </form>
  );
}

export default function AdminTicketsPage() {
  const [status, setStatus] = useState('');
  const [snQuery, setSnQuery] = useState('');
  const [snResult, setSnResult] = useState<string | null>(null);
  const { user } = useAuth();

  const { data, loading, error, load } = useAuthFetch<Ticket[]>(
    `/api/service-tickets?limit=50${status ? `&status=${status}` : ''}`
  );
  const { run, busy, note, clearNote } = useAction(load);

  const move = (t: Ticket, next: string, extra = {}) =>
    run(`/api/service-tickets/${t.id}/status`, 'PATCH', { status: next, ...extra }, `Status diubah ke ${next} ✓`);

  async function lookupSerial(e: React.FormEvent) {
    e.preventDefault();
    if (!snQuery.trim()) return;
    setSnResult('Mencari…');
    try {
      const r = await api<Ticket>(`/api/service-tickets/serial/${encodeURIComponent(snQuery.trim())}`);
      if (r.success && r.data) {
        setSnResult(`Ditemukan: ${r.data.ticketNumber} (${r.data.customerDetails.fullName} · ${r.data.status})`);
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
        <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Operasional Teknisi</p>
        <h1 className="text-2xl font-black sm:text-3xl">Tiket Servis</h1>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="card space-y-2">
          <p className="text-xs font-bold text-muted">Filter Status Tiket</p>
          <select className="field text-xs" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Semua status</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>

        <form onSubmit={lookupSerial} className="card space-y-2">
          <p className="text-xs font-bold text-muted">Lacak Serial Number Sparepart Servis</p>
          <div className="flex gap-2">
            <input className="field text-xs" value={snQuery} onChange={(e) => setSnQuery(e.target.value)} placeholder="Masukkan S/N..." />
            <button className="ghost shrink-0 text-xs">Lacak</button>
          </div>
          {snResult && <p className="text-xs font-semibold text-brand">{snResult}</p>}
        </form>
      </div>

      <StatusBanner note={note} error={error} onClear={clearNote} />

      {loading && !data ? (
        <SkeletonList count={3} />
      ) : !data?.length ? (
        <div className="card py-10 text-center text-sm text-muted">Tidak ada tiket servis pada status ini.</div>
      ) : (
        <div className="space-y-4">
          {data.map((t) => (
            <div key={t.id} className="card space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-black">{t.ticketNumber}</span>
                    <span className="badge bg-brand/12 text-brand">{t.status}</span>
                    {t.paidAt && <span className="badge bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">Lunas</span>}
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    <b>{t.serviceName}</b> · {t.customerDetails.fullName} ({t.customerDetails.phoneNumber})
                  </p>
                </div>
                {t.amountDue > 0 && <p className="font-black text-brand">{rupiah(t.amountDue)}</p>}
              </div>

              <div className="rounded-2xl bg-bg p-3 text-xs sm:text-sm">
                <p><b>{t.device.brand} {t.device.model}:</b> {t.complaint}</p>
              </div>

              {['DIAGNOSING', 'WAITING_APPROVAL'].includes(t.status) && <QuoteForm t={t} run={run} busy={busy} />}

              {t.status === 'IN_PROGRESS' && (
                <form
                  className="space-y-2 rounded-2xl border border-line p-3.5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    void move(t, 'READY_FOR_PICKUP', {
                      serials: t.parts
                        .filter((p) => p.requiresSerialNumber)
                        .map((p) => ({
                          productId: p.productId,
                          serialNumbers: String(f.get(p.productId)).split(/[\n,]+/).map((s) => s.trim()).filter(Boolean),
                        })),
                    });
                  }}
                >
                  {t.parts.filter((p) => p.requiresSerialNumber).map((p) => (
                    <textarea key={p.productId} className="field text-xs" name={p.productId} required placeholder={`${p.quantity} serial number untuk ${p.productName}`} />
                  ))}
                  <button className="btn py-2 text-xs" disabled={busy}>Selesai Dikerjakan (Siap Diambil)</button>
                </form>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {t.status === 'BOOKED' && (
                  <button className="btn py-1.5 text-xs" disabled={busy} onClick={() => move(t, 'RECEIVED')}>Unit Diterima</button>
                )}
                {t.status === 'RECEIVED' && (
                  <button className="btn py-1.5 text-xs" disabled={busy} onClick={() => move(t, 'DIAGNOSING')}>Mulai Diagnosa</button>
                )}
                {t.status === 'READY_FOR_PICKUP' && (
                  t.amountDue > 0 && !t.paidAt ? (
                    <span className="text-xs font-semibold text-amber-500">Menunggu pembayaran {rupiah(t.amountDue)}</span>
                  ) : (
                    <button className="btn py-1.5 text-xs" disabled={busy} onClick={() => confirm('Unit sudah diserahkan ke pelanggan?') && move(t, 'COMPLETED')}>
                      Serahkan Unit (Selesai)
                    </button>
                  )
                )}
                {user?.role === 'ADMIN' && !['COMPLETED', 'CANCELLED'].includes(t.status) && (
                  <button className="ghost py-1.5 text-xs text-red-500" disabled={busy} onClick={() => confirm('Batalkan tiket ini?') && run(`/api/service-tickets/${t.id}/cancel`, 'POST', { note: 'Dibatalkan admin' }, 'Tiket dibatalkan ✓')}>
                    Batalkan Tiket
                  </button>
                )}
                {user?.role === 'ADMIN' && t.paymentReview?.required && (
                  <button className="ghost py-1.5 text-xs" disabled={busy} onClick={() => confirm('Tandai payment review selesai?') && run(`/api/service-tickets/${t.id}/payment-review`, 'PATCH', { note: 'Diselesaikan admin' })}>
                    Selesaikan Review Pembayaran
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
