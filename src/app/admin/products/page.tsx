'use client';
import Image from 'next/image';
import { useState } from 'react';
import { Field, formValues, Modal, StatusBanner, Upload, useAction } from '@/components/admin/common';
import { IconPlus, IconSearch } from '@/components/Icons';
import { SkeletonList } from '@/components/Motion';
import { rupiah } from '@/lib/api';
import { useAuthFetch } from '@/lib/useFetch';

type Product = {
  id: string;
  sku: string;
  name: string;
  category?: string;
  brand: string;
  shortCaption: string;
  condition?: string;
  costPrice: number;
  sellingPrice: number;
  stockOnHand: number;
  isActive: boolean;
  isPromo?: boolean;
  promoPrice?: number | null;
  promoStart?: string | null;
  promoEnd?: string | null;
  images: { url: string; storagePath: string }[];
};

const CATEGORIES = [
  'CPU',
  'GPU',
  'MOTHERBOARD',
  'RAM',
  'STORAGE',
  'PSU',
  'CASE',
  'COOLER',
  'MONITOR',
  'PERIPHERAL',
  'ACCESSORY',
];

const CONDITIONS = [
  'Baru / Segel (100%)',
  'Like New / Mulus (95–99%)',
  'Layak Pakai / Normal (85–94%)',
  'Refurbished / Tested (80%+)',
];

const NUMBERS = [
  'costPrice',
  'sellingPrice',
  'promoPrice',
  'initialStock',
  'weightGrams',
  'lengthCm',
  'widthCm',
  'heightCm',
];

const BASE = '/api/admin/products';

function toDateInput(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

function formatShortDate(iso?: string | null): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function isPromoActiveNow(p: Product): boolean {
  if (!p.isPromo || !p.promoPrice || p.promoPrice <= 0 || p.promoPrice >= p.sellingPrice) {
    return false;
  }
  const now = Date.now();
  if (p.promoStart && now < new Date(p.promoStart).getTime()) return false;
  if (p.promoEnd) {
    const end = new Date(p.promoEnd);
    if (p.promoEnd.length <= 10) end.setHours(23, 59, 59, 999);
    if (now > end.getTime()) return false;
  }
  return true;
}

export default function AdminProductsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [createPromo, setCreatePromo] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [editPromo, setEditPromo] = useState(false);

  const { data, loading, error, load } = useAuthFetch<Product[]>(
    `${BASE}?page=${page}&limit=10&search=${encodeURIComponent(search)}`
  );
  const { run, busy, note, clearNote } = useAction(load);

  function openEdit(p: Product) {
    setEditing(p);
    setEditPromo(Boolean(p.isPromo));
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const {
      lengthCm,
      widthCm,
      heightCm,
      promoPrice,
      promoStart,
      promoEnd,
      ...body
    } = formValues(form, NUMBERS);

    const payload = {
      ...body,
      dimensions: { lengthCm, widthCm, heightCm },
      isPromo: createPromo,
      promoPrice: createPromo && promoPrice ? Number(promoPrice) : null,
      promoStart: createPromo && promoStart ? promoStart : null,
      promoEnd: createPromo && promoEnd ? promoEnd : null,
    };

    const ok = await run(BASE, 'POST', payload, 'Produk berhasil ditambahkan ✓');
    if (ok) {
      form.reset();
      setCreatePromo(false);
      setCreateOpen(false);
    }
  }

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const { promoPrice, promoStart, promoEnd, ...body } = formValues(e.currentTarget, NUMBERS);

    const payload = {
      ...body,
      isPromo: editPromo,
      promoPrice: editPromo && promoPrice ? Number(promoPrice) : null,
      promoStart: editPromo && promoStart ? promoStart : null,
      promoEnd: editPromo && promoEnd ? promoEnd : null,
    };

    const ok = await run(
      `${BASE}/${editing.id}`,
      'PATCH',
      payload,
      'Perubahan produk tersimpan ✓'
    );
    if (ok) setEditing(null);
  }

  return (
    <div className="animate-fade space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Katalog Toko</p>
          <h1 className="text-2xl font-black sm:text-3xl">Manajemen Produk</h1>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setCreatePromo(false);
            setCreateOpen(true);
          }}
        >
          <IconPlus /> Tambah Produk
        </button>
      </div>

      <StatusBanner note={note} error={error} onClear={clearNote} />

      <div className="relative">
        <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          className="field !pl-10"
          placeholder="Cari nama produk atau SKU..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {loading && !data ? (
        <SkeletonList count={3} />
      ) : !data?.length ? (
        <div className="card py-10 text-center text-sm text-muted">Belum ada produk ditemukan.</div>
      ) : (
        <div className="space-y-4">
          {data.map((p) => {
            const promoActive = isPromoActiveNow(p);
            return (
              <div key={p.id} className="card space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-black">{p.name}</h2>
                      <span className="badge bg-surface-2 text-muted">{p.sku}</span>
                      <span
                        className={`badge ${
                          p.isActive
                            ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                            : 'bg-red-500/12 text-red-500'
                        }`}
                      >
                        {p.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                      {p.isPromo && (
                        <span
                          className={`badge ${
                            promoActive
                              ? 'bg-rose-500/20 text-rose-400'
                              : 'bg-amber-500/15 text-amber-400'
                          }`}
                        >
                          {promoActive ? 'PROMO AKTIF' : 'PROMO TERJADWAL / BERAKHIR'}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-muted">
                      {p.brand} · Kondisi: <b className="text-slate-200">{p.condition || 'Baru / Segel (100%)'}</b> · Modal{' '}
                      {rupiah(p.costPrice)} ·{' '}
                      {p.isPromo && p.promoPrice ? (
                        <>
                          <span className="line-through opacity-70">{rupiah(p.sellingPrice)}</span>{' '}
                          <b className="text-rose-400">Promo {rupiah(p.promoPrice)}</b>
                        </>
                      ) : (
                        <b className="text-brand">Jual {rupiah(p.sellingPrice)}</b>
                      )}{' '}
                      · Stok Fisik <b>{p.stockOnHand}</b>
                    </p>

                    {p.isPromo && (p.promoStart || p.promoEnd) && (
                      <p className="text-[11px] text-amber-300/90">
                        Periode Promo: {formatShortDate(p.promoStart)} s/d {formatShortDate(p.promoEnd)}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="ghost py-1.5 text-xs" onClick={() => openEdit(p)}>
                      Edit Detail
                    </button>
                    {p.isActive ? (
                      <button
                        type="button"
                        className="ghost py-1.5 text-xs text-red-500"
                        disabled={busy}
                        onClick={() =>
                          confirm(`Nonaktifkan ${p.name}?`) &&
                          run(`${BASE}/${p.id}`, 'DELETE', undefined, 'Produk dinonaktifkan ✓')
                        }
                      >
                        Nonaktifkan
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="ghost py-1.5 text-xs text-emerald-600"
                        disabled={busy}
                        onClick={() =>
                          run(`${BASE}/${p.id}`, 'PATCH', { isActive: true }, 'Produk diaktifkan kembali ✓')
                        }
                      >
                        Aktifkan
                      </button>
                    )}
                  </div>
                </div>

                {/* Images */}
                <div className="flex flex-wrap items-center gap-3 border-t border-line pt-3">
                  {p.images.map((img) => (
                    <div key={img.storagePath} className="group relative">
                      <Image
                        src={img.url}
                        alt={p.name}
                        width={160}
                        height={160}
                        quality={80}
                        className="size-20 rounded-xl border border-line object-cover"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          confirm('Hapus gambar ini?') &&
                          run(
                            `${BASE}/${p.id}/images`,
                            'DELETE',
                            { storagePath: img.storagePath },
                            'Gambar dihapus ✓'
                          )
                        }
                        className="mt-1 block w-full text-center text-[11px] font-bold text-red-500 hover:underline"
                      >
                        Hapus
                      </button>
                    </div>
                  ))}
                  <Upload
                    field="images"
                    multiple
                    label="Tambah Foto"
                    onPick={(form) => run(`${BASE}/${p.id}/images`, 'POST', form, 'Foto diupload ✓')}
                  />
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
        <button className="ghost" disabled={(data?.length ?? 0) < 10} onClick={() => setPage(page + 1)}>
          Berikutnya →
        </button>
      </div>

      {/* Create Product Modal */}
      <Modal open={createOpen} title="Tambah Produk Baru" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-2">
          <Field label="SKU" name="sku" required placeholder="GPU-RTX4060-01" />
          <Field label="Nama Produk" name="name" required minLength={3} placeholder="RTX 4060 8GB" />
          <Field label="Merek" name="brand" required placeholder="ASUS / MSI / NVIDIA" />
          <label className="block space-y-1 text-xs font-semibold text-muted">
            <span>Kategori</span>
            <select className="field" name="category">
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-xs font-semibold text-muted sm:col-span-2">
            <span>Tingkat Kelayakan</span>
            <select className="field" name="condition" defaultValue={CONDITIONS[0]}>
              {CONDITIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <div className="sm:col-span-2">
            <Field label="Deskripsi Singkat" name="shortCaption" required minLength={3} placeholder="Ringkasan fitur utama" />
          </div>
          <Field label="Harga Modal (Rp)" name="costPrice" type="number" min={0} required />
          <Field label="Harga Jual Awal (Rp)" name="sellingPrice" type="number" min={1} required />

          {/* Pengaturan Promo */}
          <div className="space-y-3 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3.5 sm:col-span-2">
            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-violet-200">
              <input
                type="checkbox"
                checked={createPromo}
                onChange={(e) => setCreatePromo(e.target.checked)}
                className="h-4 w-4 accent-violet-500"
              />
              Tandai sebagai Produk PROMO (Harga awal dicoret)
            </label>
            {createPromo && (
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Harga Promo Baru (Rp)" name="promoPrice" type="number" min={1} required />
                <Field label="Berlaku Dari" name="promoStart" type="date" required />
                <Field label="Berlaku Sampai" name="promoEnd" type="date" required />
              </div>
            )}
          </div>

          <Field label="Stok Awal" name="initialStock" type="number" min={0} defaultValue={0} />
          <Field label="Berat (gram)" name="weightGrams" type="number" min={1} required defaultValue={500} />
          <Field label="Panjang (cm)" name="lengthCm" type="number" min={1} required defaultValue={20} />
          <Field label="Lebar (cm)" name="widthCm" type="number" min={1} required defaultValue={15} />
          <Field label="Tinggi (cm)" name="heightCm" type="number" min={1} required defaultValue={8} />
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <button type="button" className="ghost" onClick={() => setCreateOpen(false)}>
              Batal
            </button>
            <button className="btn" disabled={busy}>
              {busy ? 'Menyimpan…' : 'Simpan Produk'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Product Modal */}
      <Modal open={Boolean(editing)} title={`Edit: ${editing?.name ?? ''}`} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={handleUpdate} className="grid gap-3 sm:grid-cols-2">
            <Field label="Nama Produk" name="name" defaultValue={editing.name} required />
            <Field label="Merek" name="brand" defaultValue={editing.brand} required />
            <label className="block space-y-1 text-xs font-semibold text-muted sm:col-span-2">
              <span>Tingkat Kelayakan</span>
              <select
                className="field"
                name="condition"
                defaultValue={editing.condition || CONDITIONS[0]}
              >
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <div className="sm:col-span-2">
              <Field label="Deskripsi Singkat" name="shortCaption" defaultValue={editing.shortCaption} required />
            </div>
            <Field label="Harga Modal (Rp)" name="costPrice" type="number" min={0} defaultValue={editing.costPrice} required />
            <Field label="Harga Jual Awal (Rp)" name="sellingPrice" type="number" min={1} defaultValue={editing.sellingPrice} required />

            {/* Pengaturan Promo */}
            <div className="space-y-3 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3.5 sm:col-span-2">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-violet-200">
                <input
                  type="checkbox"
                  checked={editPromo}
                  onChange={(e) => setEditPromo(e.target.checked)}
                  className="h-4 w-4 accent-violet-500"
                />
                Tandai sebagai Produk PROMO (Harga awal dicoret)
              </label>
              {editPromo && (
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field
                    label="Harga Promo Baru (Rp)"
                    name="promoPrice"
                    type="number"
                    min={1}
                    defaultValue={editing.promoPrice ?? ''}
                    required
                  />
                  <Field
                    label="Berlaku Dari"
                    name="promoStart"
                    type="date"
                    defaultValue={toDateInput(editing.promoStart)}
                    required
                  />
                  <Field
                    label="Berlaku Sampai"
                    name="promoEnd"
                    type="date"
                    defaultValue={toDateInput(editing.promoEnd)}
                    required
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
              <button type="button" className="ghost" onClick={() => setEditing(null)}>
                Batal
              </button>
              <button className="btn" disabled={busy}>
                {busy ? 'Menyimpan…' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}