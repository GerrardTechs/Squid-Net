'use client';
import { useState } from 'react';
import { Modal, StatusBanner, useAction } from '@/components/admin/common';
import { SkeletonList } from '@/components/Motion';
import { useAuthFetch } from '@/lib/useFetch';

type TariffItem = { label: string; price: string; badge?: string };

type ArenaZone = {
  key: 'vip' | 'ac' | 'regular' | 'ps';
  tabLabel: string;
  eyebrow: string;
  title: string;
  cardTitle: string;
  badge: string;
  startPriceLabel: string;
  ctaLabel: string;
  subtitle: string;
  tariffs: TariffItem[];
  isActive: boolean;
};

const BASE = '/api/admin/arenas';

// Ubah "Rp 8.000" -> "Rp 8K / jam" secara otomatis dari paket tarif pertama
function formatStartPrice(tariffs?: TariffItem[], fallback = '') {
  const firstPrice = tariffs?.[0]?.price || '';
  const digits = firstPrice.replace(/\D/g, '');
  if (!digits) return fallback;
  const num = Number(digits);
  if (num >= 1000 && num % 1000 === 0) {
    return `Rp ${num / 1000}K / jam`;
  }
  return `${firstPrice} / jam`;
}

export default function AdminArenasPage() {
  const { data, loading, error, load } = useAuthFetch<ArenaZone[]>(BASE);
  const { run, busy, note, clearNote } = useAction(load);
  const [editing, setEditing] = useState<ArenaZone | null>(null);

  function updateTariff(idx: number, field: keyof TariffItem, value: string) {
    if (!editing) return;
    const next = editing.tariffs.map((t, i) => (i === idx ? { ...t, [field]: value } : t));
    // Jika harga paket pertama (index 0) diubah, ikut update Label Harga Mulai di kartu
    const nextStartPrice =
      idx === 0 && field === 'price'
        ? formatStartPrice(next, editing.startPriceLabel)
        : editing.startPriceLabel;
    setEditing({ ...editing, tariffs: next, startPriceLabel: nextStartPrice });
  }

  function addTariff() {
    if (!editing) return;
    setEditing({
      ...editing,
      tariffs: [...editing.tariffs, { label: 'Paket Baru', price: 'Rp 0', badge: '' }],
    });
  }

  function removeTariff(idx: number) {
    if (!editing) return;
    const next = editing.tariffs.filter((_, i) => i !== idx);
    setEditing({
      ...editing,
      tariffs: next,
      startPriceLabel: formatStartPrice(next, editing.startPriceLabel),
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const cleanTariffs = editing.tariffs
      .filter((t) => t.label.trim() && t.price.trim())
      .map((t) => ({
        label: t.label.trim(),
        price: t.price.trim(),
        ...(t.badge?.trim() ? { badge: t.badge.trim() } : {}),
      }));

    // Pastikan yang disimpan ke DB juga selalu sinkron dengan harga paket pertama
    const syncedStartPrice = formatStartPrice(cleanTariffs, editing.startPriceLabel);

    const ok = await run(
      `${BASE}/${editing.key}`,
      'PATCH',
      {
        tabLabel: editing.tabLabel,
        eyebrow: editing.eyebrow,
        title: editing.title,
        cardTitle: editing.cardTitle,
        badge: editing.badge,
        startPriceLabel: syncedStartPrice,
        subtitle: editing.subtitle,
        tariffs: cleanTariffs,
      },
      `Tarif ${editing.cardTitle} diperbarui ✓`,
    );
    if (ok) setEditing(null);
  }

  return (
    <div className="animate-fade space-y-5">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Warnet &amp; Console</p>
        <h1 className="text-2xl font-black sm:text-3xl">Manajemen Tarif Arena</h1>
      </div>

      <StatusBanner note={note} error={error} onClear={clearNote} />

      {loading && !data ? (
        <SkeletonList count={4} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {(data ?? []).map((z) => (
            <div key={z.key} className="card flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="badge bg-violet-500/20 text-violet-300">{z.badge}</span>
                    <h2 className="font-display mt-1.5 text-lg font-black text-white">{z.cardTitle}</h2>
                  </div>
                  <span className="font-display text-sm font-black text-[#00e5ff]">
                    {formatStartPrice(z.tariffs, z.startPriceLabel)}
                  </span>
                </div>
                <p className="text-xs text-muted">{z.subtitle}</p>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  {z.tariffs.map((t) => (
                    <div key={t.label} className="rounded-xl border border-line bg-bg/60 p-2.5">
                      <p className="text-[11px] text-muted">
                        {t.label} {t.badge ? `· ${t.badge}` : ''}
                      </p>
                      <p className="font-display text-sm font-black text-white">{t.price}</p>
                    </div>
                  ))}
                </div>
              </div>

              <button type="button" className="btn w-full text-xs" onClick={() => setEditing(z)}>
                Edit Tarif {z.tabLabel}
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(editing)} title={`Edit Zona: ${editing?.cardTitle ?? ''}`} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-xs font-semibold text-muted">
                <span>Judul Kartu</span>
                <input
                  className="field"
                  value={editing.cardTitle}
                  onChange={(e) => setEditing({ ...editing, cardTitle: e.target.value })}
                  required
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold text-muted">
                <span>Label Harga Mulai (Otomatis dari paket ke-1)</span>
                <input
                  className="field"
                  value={editing.startPriceLabel}
                  onChange={(e) => setEditing({ ...editing, startPriceLabel: e.target.value })}
                  required
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold text-muted sm:col-span-2">
                <span>Judul Daftar Tarif</span>
                <input
                  className="field"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  required
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold text-muted sm:col-span-2">
                <span>Deskripsi Singkat</span>
                <textarea
                  rows={2}
                  className="field resize-none"
                  value={editing.subtitle}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                  required
                />
              </label>
            </div>

            <div className="space-y-2 border-t border-line pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Daftar Paket Tarif</span>
                <button type="button" onClick={addTariff} className="ghost !px-2.5 !py-1 text-[11px]">
                  + Tambah Paket
                </button>
              </div>
              {editing.tariffs.map((t, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <input
                    className="field col-span-5 text-xs"
                    placeholder="Nama paket"
                    value={t.label}
                    onChange={(e) => updateTariff(idx, 'label', e.target.value)}
                    required
                  />
                  <input
                    className="field col-span-4 text-xs"
                    placeholder="Rp 10.000"
                    value={t.price}
                    onChange={(e) => updateTariff(idx, 'price', e.target.value)}
                    required
                  />
                  <input
                    className="field col-span-2 text-xs"
                    placeholder="Badge"
                    value={t.badge || ''}
                    onChange={(e) => updateTariff(idx, 'badge', e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeTariff(idx)}
                    className="ghost col-span-1 !p-0 text-xs text-red-400"
                    aria-label="Hapus paket"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="ghost" onClick={() => setEditing(null)}>
                Batal
              </button>
              <button className="btn" disabled={busy}>
                {busy ? 'Menyimpan…' : 'Simpan Tarif'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}