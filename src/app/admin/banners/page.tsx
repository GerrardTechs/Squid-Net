'use client';
import Image from 'next/image';
import { useState } from 'react';
import { Field, formValues, Modal, StatusBanner, Upload, useAction } from '@/components/admin/common';
import { IconPlus } from '@/components/Icons';
import { SkeletonList } from '@/components/Motion';
import { useAuthFetch } from '@/lib/useFetch';

type Banner = {
  _id: string;
  title: string;
  subtitle?: string;
  linkUrl?: string;
  sortOrder: number;
  isActive: boolean;
  image?: { url: string };
};

const BASE = '/api/admin/banners';

export default function AdminBannersPage() {
  const { data, loading, error, load } = useAuthFetch<Banner[]>(BASE);
  const { run, busy, note, clearNote } = useAction(load);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const ok = await run(BASE, 'POST', formValues(form, ['sortOrder']), 'Banner dibuat. Upload gambarnya agar tampil di beranda ✓');
    if (ok) {
      form.reset();
      setCreateOpen(false);
    }
  }

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const ok = await run(`${BASE}/${editing._id}`, 'PATCH', formValues(e.currentTarget, ['sortOrder']), 'Banner diperbarui ✓');
    if (ok) setEditing(null);
  }

  return (
    <div className="animate-fade space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Promosi Beranda</p>
          <h1 className="text-2xl font-black sm:text-3xl">Banner Halaman Depan</h1>
          <p className="mt-1 text-xs text-muted">Ukuran disarankan 1600×600 px (maks 2 MB). Banner muncul di web publik setelah diberi gambar dan aktif.</p>
        </div>
        <button type="button" className="btn" onClick={() => setCreateOpen(true)}>
          <IconPlus /> Buat Banner
        </button>
      </div>

      <StatusBanner note={note} error={error} onClear={clearNote} />

      {loading && !data ? (
        <SkeletonList count={2} />
      ) : !data?.length ? (
        <div className="card py-10 text-center text-sm text-muted">Belum ada banner.</div>
      ) : (
        <div className="space-y-4">
          {data.map((b) => (
            <div key={b._id} className="card space-y-4">
              {b.image ? (
                <div className="relative overflow-hidden rounded-2xl border border-line">
                  <Image src={b.image.url} alt={b.title} width={1600} height={600} quality={90} className="aspect-[8/3] w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 to-transparent p-4 text-white">
                    <p className="font-black">{b.title}</p>
                    {b.subtitle && <p className="text-xs text-slate-200">{b.subtitle}</p>}
                  </div>
                </div>
              ) : (
                <div className="flex aspect-[8/3] items-center justify-center rounded-2xl border border-dashed border-line bg-bg text-xs text-muted">
                  Belum ada gambar — upload gambar 1600×600 agar banner tampil di halaman depan.
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-ink">{b.title}</span>
                  <span className="badge bg-surface-2 text-muted">Urutan #{b.sortOrder}</span>
                  <span className={`badge ${b.isActive && b.image ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'}`}>
                    {!b.image ? 'Butuh Gambar' : b.isActive ? 'Tampil di Beranda' : 'Disembunyikan'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" className="btn py-1.5 text-xs" onClick={() => setEditing(b)}>Edit Teks</button>
                  <Upload field="image" label={b.image ? 'Ganti Gambar' : 'Upload Gambar'} onPick={(form) => run(`${BASE}/${b._id}/image`, 'POST', form, 'Gambar banner diperbarui ✓')} />
                  <button type="button" className="ghost py-1.5 text-xs" disabled={busy} onClick={() => run(`${BASE}/${b._id}`, 'PATCH', { isActive: !b.isActive })}>
                    {b.isActive ? 'Sembunyikan' : 'Tampilkan'}
                  </button>
                  <button type="button" className="ghost py-1.5 text-xs text-red-500" disabled={busy} onClick={() => confirm('Hapus banner ini?') && run(`${BASE}/${b._id}`, 'DELETE', undefined, 'Banner dihapus ✓')}>
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={createOpen} title="Buat Banner Baru" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-2">
          <Field label="Judul Banner" name="title" required minLength={2} placeholder="Promo Rakit PC Gaming" />
          <Field label="Subjudul (Opsional)" name="subtitle" placeholder="Gratis instalasi & kabel manajemen" />
          <Field label="Link Tujuan (/shop atau https://…)" name="linkUrl" placeholder="/shop" />
          <Field label="Urutan Tampil" name="sortOrder" type="number" min={0} defaultValue={0} />
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <button type="button" className="ghost" onClick={() => setCreateOpen(false)}>Batal</button>
            <button className="btn" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan Banner'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(editing)} title="Edit Banner" onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={handleUpdate} className="grid gap-3 sm:grid-cols-2">
            <Field label="Judul Banner" name="title" defaultValue={editing.title} required minLength={2} />
            <Field label="Subjudul" name="subtitle" defaultValue={editing.subtitle ?? ''} />
            <Field label="Link Tujuan" name="linkUrl" defaultValue={editing.linkUrl ?? ''} />
            <Field label="Urutan Tampil" name="sortOrder" type="number" min={0} defaultValue={editing.sortOrder} />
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
