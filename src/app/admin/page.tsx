'use client';
import Link from 'next/link';
import { useState } from 'react';
import { rupiah } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useAuthFetch } from '@/lib/useFetch';

type Metric = { label: string; value: number };

function flattenMetrics(obj: unknown, prefix = ''): Metric[] {
  if (!obj || typeof obj !== 'object') return [];
  const out: Metric[] = [];
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'number') {
      out.push({ label: key, value: v });
    } else if (v && typeof v === 'object' && !Array.isArray(v)) {
      out.push(...flattenMetrics(v, key));
    }
  }
  return out;
}

function formatMetricLabel(raw: string) {
  return raw
    .replace(/\./g, ' · ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const qs = new URLSearchParams();
  if (startDate) qs.set('startDate', startDate);
  if (endDate) qs.set('endDate', endDate);
  const url = `/api/reports/summary${qs.toString() ? `?${qs}` : ''}`;

  const { data, loading, error } = useAuthFetch<unknown>(url);
  const metrics = flattenMetrics(data);

  return (
    <div className="animate-fade space-y-6">
      {/* Top Welcome Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-violet-500/25 bg-gradient-to-r from-[#1a1136] via-[#140e29] to-[#0f172a] p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-violet-400">
            WELCOME BACK · RINGKASAN OPERASIONAL
          </p>
          <h1 className="font-display mt-1 text-2xl font-black text-white sm:text-3xl">
            {user?.name || 'Dashboard Admin'}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="field !w-auto text-xs"
          />
          <span className="text-xs text-slate-400">s/d</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="field !w-auto text-xs"
          />
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: '/admin/products', title: 'Kelola Produk →', sub: 'Tambah, edit & foto', accent: 'from-violet-600/25 to-fuchsia-600/10' },
          { href: '/admin/services', title: 'Kelola Layanan →', sub: 'Tarif & gambar servis', accent: 'from-cyan-600/25 to-blue-600/10' },
          { href: '/admin/banners', title: 'Kelola Banner →', sub: 'Promo halaman depan', accent: 'from-indigo-600/25 to-violet-600/10' },
          { href: '/admin/orders', title: 'Proses Pesanan →', sub: 'Kemas, resi & S/N', accent: 'from-emerald-600/25 to-cyan-600/10' },
        ].map((q) => (
          <Link
            key={q.href}
            href={q.href}
            className={`card bg-gradient-to-br ${q.accent} hover:-translate-y-0.5`}
          >
            <p className="font-display text-sm font-black text-white">{q.title}</p>
            <p className="mt-1 text-xs text-slate-400">{q.sub}</p>
          </Link>
        ))}
      </div>

      {/* Summary Metrics */}
      <div>
        <h2 className="font-display mb-3 text-base font-black tracking-wide text-white">
          LAPORAN RINGKASAN
        </h2>

        {error && (
          <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs font-semibold text-red-400">
            {error}
          </p>
        )}

        {loading && !data ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card h-24 animate-pulse bg-violet-500/5" />
            ))}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((m) => {
              const isMoney =
                /revenue|shipping|profit|cost|amount|income/i.test(m.label) &&
                !/lowStock|orderStatus|count|qty|orders|tickets|items/i.test(m.label);
              return (
                <div key={m.label} className="card">
                  <p className="text-[11px] font-semibold text-slate-400">
                    {formatMetricLabel(m.label)}
                  </p>
                  <p className="font-display mt-2 text-2xl font-black text-transparent bg-gradient-to-r from-violet-300 to-cyan-300 bg-clip-text">
                    {isMoney ? rupiah(m.value) : m.value.toLocaleString('id-ID')}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
