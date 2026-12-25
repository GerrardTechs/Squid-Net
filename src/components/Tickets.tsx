'use client';
import Link from 'next/link';
import { useState } from 'react';
import { api, rupiah } from '@/lib/api';
import { errorText } from '@/lib/auth';
import { useAuthFetch } from '@/lib/useFetch';
import { SkeletonList } from './Motion';

export { useAuthFetch as useMine };

type Ticket = {
  id: string;
  ticketNumber: string;
  status: string;
  serviceName: string;
  complaint: string;
  device: { brand: string; model: string };
  diagnosis: string | null;
  diagnosisFee: number;
  laborCost: number;
  parts: { productId: string; productName: string; quantity: number; sellingPrice: number }[];
  quoteTotal: number | null;
  quoteDecision: string | null;
  amountDue: number;
  paidAt: string | null;
};

const STEPS = [
  ['BOOKED', 'Booking'],
  ['RECEIVED', 'Diterima'],
  ['DIAGNOSING', 'Diagnosa'],
  ['WAITING_APPROVAL', 'Quote'],
  ['IN_PROGRESS', 'Dikerjakan'],
  ['READY_FOR_PICKUP', 'Siap Diambil'],
  ['COMPLETED', 'Selesai'],
] as const;

const label = (s: string) => STEPS.find(([k]) => k === s)?.[1] ?? 'Dibatalkan';

export function TicketList() {
  const [page, setPage] = useState(1);
  const { data, loading, error } = useAuthFetch<Ticket[]>(`/api/service-tickets/me?page=${page}&limit=10`);

  return (
    <div className="animate-fade space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black sm:text-3xl">Tiket Servis Saya</h1>
          <p className="text-sm text-muted">Pantau progres perbaikan dan persetujuan biaya secara real-time.</p>
        </div>
        <Link href="/services" className="btn text-sm">+ Booking Baru</Link>
      </div>

      {error && <p className="card text-sm text-red-500">{error}</p>}
      {loading && !data ? (
        <SkeletonList count={3} />
      ) : !data?.length ? (
        <div className="card py-10 text-center space-y-3">
          <p className="font-bold">Belum ada tiket servis.</p>
          <Link className="btn" href="/services">Booking Servis Sekarang</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((t) => (
            <Link
              key={t.id}
              href={`/my-services/${t.id}`}
              className="card card-hover flex flex-wrap items-center justify-between gap-3"
            >
              <div className="space-y-0.5">
                <p className="font-black">{t.ticketNumber}</p>
                <p className="text-sm text-muted">
                  {t.serviceName} · {t.device.brand} {t.device.model}
                </p>
              </div>
              <span className="badge bg-brand/12 text-brand">{label(t.status)}</span>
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

export function TicketDetail({ id }: { id: string }) {
  const { data: t, loading, error, setError, load } = useAuthFetch<Ticket>(`/api/service-tickets/${id}`);
  const [busy, setBusy] = useState(false);

  if (loading && !t) return <SkeletonList count={2} />;
  if (!t) return <p className="card text-red-500">{error || 'Tiket tidak ditemukan.'}</p>;

  async function act(action: 'approve' | 'reject' | 'cancel' | 'pay', confirmText?: string) {
    if (confirmText && !confirm(confirmText)) return;
    setBusy(true);
    setError('');
    try {
      const r = await api<{ redirectUrl: string }>(`/api/service-tickets/${id}/${action}`, {
        method: 'POST',
        body:
          action === 'pay'
            ? undefined
            : JSON.stringify(action === 'approve' ? { expectedTotal: t!.quoteTotal } : {}),
      });
      if (!r.success) setError(errorText(r));
      else if (action === 'pay') return location.assign(r.data.redirectUrl);
      await load();
    } catch {
      setError('Server tidak bisa dihubungi.');
    }
    setBusy(false);
  }

  const at = STEPS.findIndex(([k]) => k === t.status);

  return (
    <div className="animate-fade mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/my-services" className="text-xs font-bold text-brand hover:underline">
            ← Kembali ke Daftar Tiket
          </Link>
          <h1 className="mt-1 text-2xl font-black">{t.ticketNumber}</h1>
        </div>
        <span className="badge bg-brand/12 px-3 py-1 text-xs text-brand">{label(t.status)}</span>
      </div>

      {/* Stepper */}
      <ol className="card grid grid-cols-2 gap-3 text-xs sm:grid-cols-4 md:grid-cols-7">
        {STEPS.map(([k, name], i) => (
          <li
            key={k}
            className={`border-t-4 pt-2 transition-colors ${
              i <= at ? 'border-brand font-bold text-ink' : 'border-line text-muted'
            }`}
          >
            {name}
          </li>
        ))}
      </ol>

      <div className="card space-y-1.5">
        <p className="text-xs font-bold uppercase tracking-wider text-muted">Detail Perangkat</p>
        <p className="text-lg font-extrabold">{t.serviceName}</p>
        <p className="text-sm text-muted">
          <b>{t.device.brand} {t.device.model}</b> — {t.complaint}
        </p>
      </div>

      {t.diagnosis && (
        <div className="card space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-brand">Hasil Diagnosa &amp; Rincian Biaya</p>
          <p className="text-sm text-muted">{t.diagnosis}</p>
          {t.quoteDecision !== 'REJECTED' && (
            <div className="space-y-1.5 border-t border-line pt-3 text-sm">
              <p className="flex justify-between"><span>Biaya jasa teknisi</span><b>{rupiah(t.laborCost)}</b></p>
              {t.parts.map((p) => (
                <p key={p.productId} className="flex justify-between">
                  <span>{p.productName} × {p.quantity}</span>
                  <b>{rupiah(p.sellingPrice * p.quantity)}</b>
                </p>
              ))}
            </div>
          )}
          <p className="flex justify-between border-t border-line pt-3 text-lg font-black">
            <span>{t.quoteDecision === 'REJECTED' ? 'Biaya Diagnosa' : 'Total Tagihan'}</span>
            <span className="text-brand">{rupiah(t.quoteDecision === 'REJECTED' ? t.amountDue : t.quoteTotal ?? 0)}</span>
          </p>
        </div>
      )}

      {error && <p role="alert" className="rounded-xl bg-red-500/12 px-4 py-3 text-sm font-semibold text-red-500">{error}</p>}

      <div className="flex flex-wrap items-center gap-3">
        {t.status === 'WAITING_APPROVAL' && (
          <>
            <button className="btn" disabled={busy} onClick={() => act('approve', `Setujui quote ${rupiah(t.quoteTotal ?? 0)}?`)}>
              Setujui Quote
            </button>
            <button className="ghost text-red-500" disabled={busy} onClick={() => act('reject', `Tolak quote? Biaya diagnosa ${rupiah(t.diagnosisFee)} tetap ditagih.`)}>
              Tolak Quote
            </button>
          </>
        )}
        {t.status === 'READY_FOR_PICKUP' && !t.paidAt && t.amountDue > 0 && (
          <button className="btn" disabled={busy} onClick={() => act('pay')}>
            Bayar Sekarang ({rupiah(t.amountDue)})
          </button>
        )}
        {t.status === 'BOOKED' && (
          <button className="ghost text-red-500" disabled={busy} onClick={() => act('cancel', 'Batalkan tiket servis ini?')}>
            Batalkan Tiket
          </button>
        )}
        <button className="ghost" onClick={() => void load()}>Muat Ulang Status</button>
        {t.paidAt && <span className="badge bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">✓ Pembayaran Lunas</span>}
      </div>
    </div>
  );
}
