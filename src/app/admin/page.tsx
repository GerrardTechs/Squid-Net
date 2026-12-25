'use client';
import Link from 'next/link';
import { useState } from 'react';
import { rupiah } from '@/lib/api';
import { useAuthFetch } from '@/lib/useFetch';
import { SkeletonList } from '@/components/Motion';

type LowStock = { id: string; sku: string; name: string; availableStock: number; minStockThreshold: number };

function flattenMetrics(obj: unknown, prefix = ''): { label: string; value: number }[] {
  if (!obj || typeof obj !== 'object') return [];
  const out: { label: string; value: number }[] = [];
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const label = prefix ? `${prefix} · ${k}` : k;
    if (typeof v === 'number') out.push({ label, value: v });
    else if (v && typeof v === 'object' && !Array.isArray(v)) out.push(...flattenMetrics(v, label));
  }
  return out;
}

function formatMetricLabel(raw: string) {
  return raw
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function AdminDashboardPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const q = new URLSearchParams([...(from ? [['from', from]] : []), ...(to ? [['to', to]] : [])]).toString();

  const summary = useAuthFetch<Record<string, unknown>>(`/api/reports/summary${q ? `?${q}` : ''}`);
  const low = useAuthFetch<LowStock[]>('/api/stock/low');

  const metrics = flattenMetrics(summary.data);

  return (
    <div className="animate-fade space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Ringkasan Operasional</p>
          <h1 className="text-2xl font-black sm:text-3xl">Dashboard Admin</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="field !w-auto text-xs" />
          <span className="text-xs text-muted">s/d</span>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="field !w-auto text-xs" />
          {(from || to) && (
            <button type="button" className="ghost py-2 text-xs" onClick={() => { setFrom(''); setTo(''); }}>
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Quick Shortcuts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['/admin/products', 'Kelola Produk', 'Tambah, edit & foto'],
          ['/admin/services', 'Kelola Layanan', 'Tarif & gambar servis'],
          ['/admin/banners', 'Kelola Banner', 'Promo halaman depan'],
          ['/admin/orders', 'Proses Pesanan', 'Kemas, resi & S/N'],
        ].map(([href, title, sub]) => (
          <Link key={href} href={href} className="card card-hover space-y-1 p-4">
            <p className="font-extrabold text-brand">{title} →</p>
            <p className="text-xs text-muted">{sub}</p>
          </Link>
        ))}
      </div>

      {/* Metrics from /api/reports/summary */}
      <section className="space-y-3">
        <h2 className="text-lg font-black">Laporan Ringkasan</h2>
        {summary.loading && !summary.data ? (
          <SkeletonList count={1} />
        ) : summary.error ? (
          <p className="card text-sm text-red-500">{summary.error}</p>
        ) : metrics.length > 0 ? (
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            {metrics.map((m) => {
              const isMoney =
              /revenue|shipping|profit|cost|amount|income/i.test(m.label) &&
              !/lowStock|orderStatus|count|qty|orders|tickets|items/i.test(m.label);
              return (
                <div key={m.label} className="card space-y-1 p-4">
                  <p className="text-xs font-semibold text-muted">{formatMetricLabel(m.label)}</p>
                  <p className="text-xl font-black text-brand">
                    {isMoney ? rupiah(m.value) : m.value.toLocaleString('id-ID')}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="card text-sm text-muted">Belum ada data transaksi pada rentang ini.</div>
        )}
      </section>

      {/* Low Stock Alert */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black">Peringatan Stok Menipis</h2>
          <Link href="/admin/stock" className="text-xs font-bold text-brand hover:underline">
            Buka Manajemen Stok →
          </Link>
        </div>

        {low.loading && !low.data ? (
          <SkeletonList count={1} />
        ) : !low.data?.length ? (
          <div className="card text-sm text-emerald-600 dark:text-emerald-400">
            Semua stok produk dalam kondisi aman.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {low.data.map((p) => (
              <div key={p.id} className="card flex items-center justify-between gap-3 border-amber-500/30 p-4">
                <div>
                  <p className="font-bold">{p.name}</p>
                  <p className="text-xs text-muted">SKU: {p.sku}</p>
                </div>
                <span className="badge bg-red-500/15 text-red-500">
                  Sisa {p.availableStock}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
