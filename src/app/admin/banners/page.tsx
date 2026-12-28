'use client';
import Image from 'next/image';
import { useState } from 'react';
import { Field, formValues, Modal, StatusBanner, Upload, useAction } from '@/components/admin/common';
import { IconPlus } from '@/components/Icons';
import { SkeletonList } from '@/components/Motion';
import { useAuthFetch } from '@/lib/useFetch';

type BannerPlacement = 'PRIMARY' | 'ANNOUNCEMENT' | 'SECONDARY';

type Banner = {
  _id: string;
  title: string;
  subtitle?: string;
  linkUrl?: string;
  placement?: BannerPlacement;
  badge?: string;
  endDate?: string;
  sortOrder: number;
  isActive: boolean;
  image?: { url: string };
};

const BASE = '/api/admin/banners';

const PLACEMENT_META: Record<BannerPlacement, { label: string; desc: string; pillClass: string }> = {
  PRIMARY: {
    label: 'Banner Utama',
    desc: 'Tampil di atas Hero halaman pertama (disarankan 1600×600 px).',
    pillClass: 'bg-cyan-500/15 text-cyan-400',
  },
  ANNOUNCEMENT: {
    label: 'Pengumuman Teks',
    desc: 'Muncul sebagai kartu teks di bagian Highlight Informasi (tidak wajib gambar).',
    pillClass: 'bg-amber-500/15 text-amber-400',
  },
  SECONDARY: {
    label: 'Banner Sekunder',
    desc: 'Muncul di bagian Promo & Event / halaman Pengumuman (poster promosi/lomba).',
    pillClass: 'bg-violet-500/20 text-violet-300',
  },
};

function normalizePlacement(b: Banner): BannerPlacement {
  return b.placement ?? 'PRIMARY';
}

function buildPayload(form: HTMLFormElement) {
  const raw = formValues(form, ['sortOrder']) as Record<string, unknown>;
  return {
    title: String(raw.title ?? '').trim(),
    subtitle: String(raw.subtitle ?? '').trim(),
    linkUrl: String(raw.linkUrl ?? '').trim(),
    placement: (raw.placement as BannerPlacement) || 'PRIMARY',
    badge: String(raw.badge ?? '').trim(),
    endDate: String(raw.endDate ?? '').trim(),
    sortOrder: Number(raw.sortOrder ?? 0),
  };
}

export default function AdminBannersPage() {
  const { data, loading, error, load } = useAuthFetch<Banner[]>(BASE);
  const { run, busy, note, clearNote } = useAction(load);
  const [filter, setFilter] = useState<'ALL' | BannerPlacement>('ALL');
  const [createOpen, setCreateOpen] = useState(false);
  const [createPlacement, setCreatePlacement] = useState<BannerPlacement>('PRIMARY');
  const [editing, setEditing] = useState<Banner | null>(null);
  const [editPlacement, setEditPlacement] = useState<BannerPlacement>('PRIMARY');

  const items = (data ?? []).filter((b) =>
    filter === 'ALL' ? true : normalizePlacement(b) === filter
  );

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const payload = buildPayload(form);
    const msg =
      payload.placement === 'ANNOUNCEMENT'
        ? 'Pengumuman teks dibuat ✓'
        : 'Banner dibuat. Upload gambarnya agar tampil di web publik ✓';
    const ok = await run(BASE, 'POST', payload, msg);
    if (ok) {
      form.reset();
      setCreatePlacement('PRIMARY');
      setCreateOpen(false);
    }
  }

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const ok = await run(
      `${BASE}/${editing._id}`,
      'PATCH',
      buildPayload(e.currentTarget),
      'Perubahan tersimpan ✓'
    );
    if (ok) setEditing(null);
  }

  function openEditModal(b: Banner) {
    setEditing(b);
    setEditPlacement(normalizePlacement(b));
  }

  return (
    <div className="animate-fade space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand">
            Promosi &amp; Informasi
          </p>
          <h1 className="text-2xl font-black sm:text-3xl">Banner &amp; Pengumuman</h1>
          <p className="mt-1 text-xs text-muted">
            Kelola Banner Utama (Hero), Pengumuman Teks (libur/jadwal), dan Banner Sekunder (promo/lomba).
          </p>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setCreatePlacement(filter === 'ALL' ? 'PRIMARY' : filter);
            setCreateOpen(true);
          }}
        >
          <IconPlus /> Tambah Konten
        </button>
      </div>

      {/* Filter Tab */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['ALL', 'Semua'],
            ['PRIMARY', 'Banner Utama'],
            ['ANNOUNCEMENT', 'Pengumuman Teks'],
            ['SECONDARY', 'Banner Sekunder'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
              filter === key
                ? 'border-brand bg-brand text-[#040812]'
                : 'border-line bg-surface text-muted hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <StatusBanner note={note} error={error} onClear={clearNote} />

      {loading && !data ? (
        <SkeletonList count={2} />
      ) : !items.length ? (
        <div className="card py-10 text-center text-sm text-muted">
          Belum ada konten pada kategori ini.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((b) => {
            const p = normalizePlacement(b);
            const meta = PLACEMENT_META[p];
            const needsImage = p !== 'ANNOUNCEMENT' && !b.image?.url;

            return (
              <div key={b._id} className="card space-y-4">
                {p !== 'ANNOUNCEMENT' ? (
                  b.image?.url ? (
                    <div className="overflow-hidden rounded-2xl border border-line bg-slate-950">
                      <Image
                        src={b.image.url}
                        alt={b.title}
                        width={1600}
                        height={600}
                        quality={90}
                        className={
                          p === 'SECONDARY'
                            ? 'max-h-[360px] w-full bg-slate-950 object-contain'
                            : 'aspect-[8/3] w-full object-cover'
                        }
                      />
                      <div className="border-t border-white/10 bg-slate-950/90 p-3.5 text-white">
                        <div className="flex flex-wrap items-center gap-2">
                          {b.badge && (
                            <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                              {b.badge}
                            </span>
                          )}
                          <p className="font-black">{b.title}</p>
                        </div>
                        {b.subtitle && <p className="mt-0.5 text-xs text-slate-300">{b.subtitle}</p>}
                        {b.endDate && (
                          <p className="mt-1 text-[11px] text-amber-300">Batas / Periode: {b.endDate}</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex aspect-[8/3] items-center justify-center rounded-2xl border border-dashed border-line bg-bg text-xs text-muted">
                      Belum ada gambar — upload gambar agar {meta.label.toLowerCase()} tampil di web publik.
                    </div>
                  )
                ) : (
                  <div className="rounded-2xl border border-cyan-400/25 bg-bg p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {b.badge && (
                        <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                          {b.badge}
                        </span>
                      )}
                      <p className="text-sm font-black text-ink">{b.title}</p>
                    </div>
                    {b.subtitle && <p className="mt-1.5 text-xs text-muted">{b.subtitle}</p>}
                    {b.endDate && (
                      <p className="mt-2 text-[11px] font-semibold text-amber-400">
                        Berlaku / Tanggal: {b.endDate}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`badge ${meta.pillClass}`}>{meta.label}</span>
                    <span className="badge bg-surface-2 text-muted">Urutan #{b.sortOrder}</span>
                    <span
                      className={`badge ${
                        !needsImage && b.isActive
                          ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {needsImage ? 'Butuh Gambar' : b.isActive ? 'Tampil di Web' : 'Disembunyikan'}
                    </span>
                    {!b.linkUrl && (
                      <span className="badge bg-surface-2 text-muted">Tanpa link</span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" className="btn py-1.5 text-xs" onClick={() => openEditModal(b)}>
                      Edit Konten
                    </button>
                    {p !== 'ANNOUNCEMENT' && (
                      <Upload
                        field="image"
                        label={b.image ? 'Ganti Gambar' : 'Upload Gambar'}
                        onPick={(form) => run(`${BASE}/${b._id}/image`, 'POST', form, 'Gambar diperbarui ✓')}
                      />
                    )}
                    <button
                      type="button"
                      className="ghost py-1.5 text-xs"
                      disabled={busy}
                      onClick={() => run(`${BASE}/${b._id}`, 'PATCH', { isActive: !b.isActive })}
                    >
                      {b.isActive ? 'Sembunyikan' : 'Tampilkan'}
                    </button>
                    <button
                      type="button"
                      className="ghost py-1.5 text-xs text-red-500"
                      disabled={busy}
                      onClick={() =>
                        confirm('Hapus permanen item ini?') &&
                        run(`${BASE}/${b._id}`, 'DELETE', undefined, 'Konten dihapus ✓')
                      }
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah */}
      <Modal open={createOpen} title="Tambah Banner / Pengumuman" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1 text-xs font-semibold text-muted sm:col-span-2">
            <span>Penempatan / Jenis</span>
            <select
              className="field"
              name="placement"
              value={createPlacement}
              onChange={(e) => setCreatePlacement(e.target.value as BannerPlacement)}
            >
              <option value="PRIMARY">Banner Utama (Stay di atas Hero)</option>
              <option value="ANNOUNCEMENT">Pengumuman Teks (Highlight Informasi)</option>
              <option value="SECONDARY">Banner Sekunder (Poster Promo / Lomba)</option>
            </select>
            <span className="block text-[11px] font-normal text-muted">
              {PLACEMENT_META[createPlacement].desc}
            </span>
          </label>
          <Field label="Judul" name="title" required minLength={2} placeholder="Info Libur / Promo Rakit PC" />
          <Field label="Badge / Label (Opsional)" name="badge" placeholder="PROMO / LOMBA / LIBUR" />
          <div className="sm:col-span-2">
            <Field
              label="Isi / Subjudul (Opsional)"
              name="subtitle"
              placeholder="Detail pengumuman, syarat promo, atau jam buka..."
            />
          </div>
          <Field label="Tanggal / Batas Promo (Opsional)" name="endDate" placeholder="Contoh: 31 Jan 2027" />
          <Field label="Urutan Tampil" name="sortOrder" type="number" min={0} defaultValue={0} />
          <div className="sm:col-span-2">
            <Field
              label="Link Tujuan (Opsional — kosongkan jika tidak perlu diklik)"
              name="linkUrl"
              placeholder="Contoh: /services atau https://instagram.com/..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <button type="button" className="ghost" onClick={() => setCreateOpen(false)}>Batal</button>
            <button className="btn" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
          </div>
        </form>
      </Modal>

      {/* Modal Edit */}
      <Modal open={Boolean(editing)} title="Edit Konten" onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={handleUpdate} className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs font-semibold text-muted sm:col-span-2">
              <span>Penempatan / Jenis</span>
              <select
                className="field"
                name="placement"
                value={editPlacement}
                onChange={(e) => setEditPlacement(e.target.value as BannerPlacement)}
              >
                <option value="PRIMARY">Banner Utama (Stay di atas Hero)</option>
                <option value="ANNOUNCEMENT">Pengumuman Teks (Highlight Informasi)</option>
                <option value="SECONDARY">Banner Sekunder (Poster Promo / Lomba)</option>
              </select>
            </label>
            <Field label="Judul" name="title" defaultValue={editing.title} required minLength={2} />
            <Field label="Badge / Label (Opsional)" name="badge" defaultValue={editing.badge ?? ''} />
            <div className="sm:col-span-2">
              <Field label="Isi / Subjudul (Opsional)" name="subtitle" defaultValue={editing.subtitle ?? ''} />
            </div>
            <Field label="Tanggal / Batas Promo (Opsional)" name="endDate" defaultValue={editing.endDate ?? ''} />
            <Field label="Urutan Tampil" name="sortOrder" type="number" min={0} defaultValue={editing.sortOrder} />
            <div className="sm:col-span-2">
              <Field
                label="Link Tujuan (Kosongkan jika tidak perlu diklik)"
                name="linkUrl"
                defaultValue={editing.linkUrl ?? ''}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
              <button type="button" className="ghost" onClick={() => setEditing(null)}>Batal</button>
              <button className="btn" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan Perubahan'}</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}