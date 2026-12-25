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
  costPrice: number;
  sellingPrice: number;
  stockOnHand: number;
  isActive: boolean;
  images: { url: string; storagePath: string }[];
};

const CATEGORIES = ['CPU', 'GPU', 'MOTHERBOARD', 'RAM', 'STORAGE', 'PSU', 'CASE', 'COOLER', 'MONITOR', 'PERIPHERAL', 'ACCESSORY'];
const NUMBERS = ['costPrice', 'sellingPrice', 'initialStock', 'weightGrams', 'lengthCm', 'widthCm', 'heightCm'];
const BASE = '/api/admin/products';

export default function AdminProductsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const { data, loading, error, load } = useAuthFetch<Product[]>(
    `${BASE}?page=${page}&limit=10&search=${encodeURIComponent(search)}`
  );
  const { run, busy, note, clearNote } = useAction(load);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const { lengthCm, widthCm, heightCm, ...body } = formValues(form, NUMBERS);
    const ok = await run(
      BASE,
      'POST',
      { ...body, dimensions: { lengthCm, widthCm, heightCm } },
      'Produk berhasil ditambahkan ✓'
    );
    if (ok) {
      form.reset();
      setCreateOpen(false);
    }
  }

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const ok = await run(
      `${BASE}/${editing.id}`,
      'PATCH',
      formValues(e.currentTarget, NUMBERS),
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
        <button type="button" className="btn" onClick={() => setCreateOpen(true)}>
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
          {data.map((p) => (
            <div key={p.id} className="card space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-black">{p.name}</h2>
                    <span className="badge bg-surface-2 text-muted">{p.sku}</span>
                    <span className={`badge ${p.isActive ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400' : 'bg-red-500/12 text-red-500'}`}>
                      {p.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                  <p className="text-xs text-muted">
                    {p.brand} · Modal {rupiah(p.costPrice)} · <b className="text-brand">Jual {rupiah(p.sellingPrice)}</b> · Stok Fisik <b>{p.stockOnHand}</b>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button type="button" className="ghost py-1.5 text-xs" onClick={() => setEditing(p)}>
                    Edit Detail
                  </button>
                  {p.isActive ? (
                    <button
                      type="button"
                      className="ghost py-1.5 text-xs text-red-500"
                      disabled={busy}
                      onClick={() => confirm(`Nonaktifkan ${p.name}?`) && run(`${BASE}/${p.id}`, 'DELETE', undefined, 'Produk dinonaktifkan ✓')}
                    >
                      Nonaktifkan
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="ghost py-1.5 text-xs text-emerald-600"
                      disabled={busy}
                      onClick={() => run(`${BASE}/${p.id}`, 'PATCH', { isActive: true }, 'Produk diaktifkan kembali ✓')}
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
                    <Image src={img.url} alt={p.name} width={160} height={160} quality={80} className="size-20 rounded-xl object-cover border border-line" />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => confirm('Hapus gambar ini?') && run(`${BASE}/${p.id}/images`, 'DELETE', { storagePath: img.storagePath }, 'Gambar dihapus ✓')}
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
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        <button className="ghost" disabled={page === 1} onClick={() => setPage(page - 1)}>← Sebelumnya</button>
        <span className="px-2 text-xs font-semibold text-muted">Halaman {page}</span>
        <button className="ghost" disabled={(data?.length ?? 0) < 10} onClick={() => setPage(page + 1)}>Berikutnya →</button>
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
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <div className="sm:col-span-2">
            <Field label="Deskripsi Singkat" name="shortCaption" required minLength={3} placeholder="Ringkasan fitur utama" />
          </div>
          <Field label="Harga Modal (Rp)" name="costPrice" type="number" min={0} required />
          <Field label="Harga Jual (Rp)" name="sellingPrice" type="number" min={1} required />
          <Field label="Stok Awal" name="initialStock" type="number" min={0} defaultValue={0} />
          <Field label="Berat (gram)" name="weightGrams" type="number" min={1} required defaultValue={500} />
          <Field label="Panjang (cm)" name="lengthCm" type="number" min={1} required defaultValue={20} />
          <Field label="Lebar (cm)" name="widthCm" type="number" min={1} required defaultValue={15} />
          <Field label="Tinggi (cm)" name="heightCm" type="number" min={1} required defaultValue={8} />
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <button type="button" className="ghost" onClick={() => setCreateOpen(false)}>Batal</button>
            <button className="btn" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan Produk'}</button>
          </div>
        </form>
      </Modal>

      {/* Edit Product Modal */}
      <Modal open={Boolean(editing)} title={`Edit: ${editing?.name ?? ''}`} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={handleUpdate} className="grid gap-3 sm:grid-cols-2">
            <Field label="Nama Produk" name="name" defaultValue={editing.name} required />
            <Field label="Merek" name="brand" defaultValue={editing.brand} required />
            <div className="sm:col-span-2">
              <Field label="Deskripsi Singkat" name="shortCaption" defaultValue={editing.shortCaption} required />
            </div>
            <Field label="Harga Modal (Rp)" name="costPrice" type="number" min={0} defaultValue={editing.costPrice} required />
            <Field label="Harga Jual (Rp)" name="sellingPrice" type="number" min={1} defaultValue={editing.sellingPrice} required />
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
