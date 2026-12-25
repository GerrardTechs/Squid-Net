'use client';
import Image from 'next/image';
import { useState } from 'react';
import { Field, formValues, Modal, StatusBanner, Upload, useAction } from '@/components/admin/common';
import { IconPlus } from '@/components/Icons';
import { SkeletonList } from '@/components/Motion';
import { rupiah } from '@/lib/api';
import { useAuthFetch } from '@/lib/useFetch';

type Service = {
  _id: string;
  code?: string;
  name: string;
  deviceTypes?: ('PC' | 'LAPTOP')[];
  description: string;
  basePrice: number;
  diagnosisFee: number;
  estimatedDays: number;
  isActive: boolean;
  image?: { url: string };
};

const BASE = '/api/admin/services';
const NUMS = ['basePrice', 'diagnosisFee', 'estimatedDays'];

export default function AdminServicesPage() {
  const { data, loading, error, load } = useAuthFetch<Service[]>(BASE);
  const { run, busy, note, clearNote } = useAction(load);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [devPC, setDevPC] = useState(true);
  const [devLaptop, setDevLaptop] = useState(true);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const deviceTypes = [...(devPC ? ['PC'] : []), ...(devLaptop ? ['LAPTOP'] : [])];
    if (!deviceTypes.length) return alert('Pilih minimal satu jenis perangkat (PC atau LAPTOP).');
    const form = e.currentTarget;
    const body = { ...formValues(form, NUMS), deviceTypes };
    const ok = await run(BASE, 'POST', body, 'Layanan servis baru ditambahkan ✓');
    if (ok) {
      form.reset();
      setDevPC(true);
      setDevLaptop(true);
      setCreateOpen(false);
    }
  }

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const ok = await run(`${BASE}/${editing._id}`, 'PATCH', formValues(e.currentTarget, NUMS), 'Layanan berhasil diperbarui ✓');
    if (ok) setEditing(null);
  }

  return (
    <div className="animate-fade space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Katalog Bengkel</p>
          <h1 className="text-2xl font-black sm:text-3xl">Layanan Servis</h1>
        </div>
        <button type="button" className="btn" onClick={() => setCreateOpen(true)}>
          <IconPlus /> Tambah Layanan
        </button>
      </div>

      <StatusBanner note={note} error={error} onClear={clearNote} />

      {loading && !data ? (
        <SkeletonList count={3} />
      ) : !data?.length ? (
        <div className="card py-10 text-center text-sm text-muted">Belum ada layanan servis.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((s) => (
            <div key={s._id} className="card flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-black">{s.name}</h2>
                      {s.code && <span className="badge bg-surface-2 text-muted">{s.code}</span>}
                    </div>
                    <p className="mt-1 text-xs text-muted">{s.description}</p>
                  </div>
                  <span className={`badge shrink-0 ${s.isActive ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400' : 'bg-red-500/12 text-red-500'}`}>
                    {s.isActive ? 'Aktif' : 'Disembunyikan'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-2xl bg-bg p-3 text-xs">
                  <div><p className="text-muted">Harga Mulai</p><b className="text-brand">{rupiah(s.basePrice)}</b></div>
                  <div><p className="text-muted">Diagnosa</p><b>{rupiah(s.diagnosisFee)}</b></div>
                  <div><p className="text-muted">Estimasi</p><b>{s.estimatedDays} hari</b></div>
                </div>

                {s.image && (
                  <Image src={s.image.url} alt={s.name} width={480} height={270} quality={85} className="aspect-video w-full rounded-2xl object-cover border border-line" />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
                <button type="button" className="btn py-1.5 text-xs" onClick={() => setEditing(s)}>Edit</button>
                <Upload field="image" label={s.image ? 'Ganti Gambar' : 'Upload Gambar'} onPick={(form) => run(`${BASE}/${s._id}/image`, 'POST', form, 'Gambar layanan diperbarui ✓')} />
                {s.image && (
                  <button type="button" className="ghost py-1.5 text-xs text-red-500" disabled={busy} onClick={() => confirm('Hapus gambar layanan?') && run(`${BASE}/${s._id}/image`, 'DELETE', undefined, 'Gambar dihapus ✓')}>
                    Hapus Gambar
                  </button>
                )}
                <button type="button" className="ghost py-1.5 text-xs" disabled={busy} onClick={() => run(`${BASE}/${s._id}`, 'PATCH', { isActive: !s.isActive })}>
                  {s.isActive ? 'Sembunyikan' : 'Tampilkan'}
                </button>
                <button type="button" className="ghost py-1.5 text-xs text-red-500" disabled={busy} onClick={() => confirm(`Hapus layanan "${s.name}"?`) && run(`${BASE}/${s._id}`, 'DELETE', undefined, 'Layanan dihapus ✓')}>
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Service Modal */}
      <Modal open={createOpen} title="Tambah Layanan Servis" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-2">
          <Field label="Kode Layanan" name="code" required placeholder="SRV-CLEAN" />
          <Field label="Nama Layanan" name="name" required minLength={3} placeholder="Cleaning & Repaste PC" />
          <Field label="Harga Mulai (Rp)" name="basePrice" type="number" min={0} required />
          <Field label="Biaya Diagnosa (Rp)" name="diagnosisFee" type="number" min={0} required />
          <Field label="Estimasi Pengerjaan (hari)" name="estimatedDays" type="number" min={1} required defaultValue={1} />
          <div className="space-y-1 text-xs font-semibold text-muted">
            <span>Jenis Perangkat</span>
            <div className="flex gap-4 pt-2 text-sm text-ink">
              <label className="flex items-center gap-2"><input type="checkbox" checked={devPC} onChange={(e) => setDevPC(e.target.checked)} className="size-4 accent-brand" /> PC</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={devLaptop} onChange={(e) => setDevLaptop(e.target.checked)} className="size-4 accent-brand" /> LAPTOP</label>
            </div>
          </div>
          <div className="sm:col-span-2">
            <Field label="Deskripsi Layanan" name="description" required minLength={5} placeholder="Penjelasan singkat layanan servis" />
          </div>
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <button type="button" className="ghost" onClick={() => setCreateOpen(false)}>Batal</button>
            <button className="btn" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan Layanan'}</button>
          </div>
        </form>
      </Modal>

      {/* Edit Service Modal */}
      <Modal open={Boolean(editing)} title={`Edit: ${editing?.name ?? ''}`} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={handleUpdate} className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Nama Layanan" name="name" defaultValue={editing.name} required />
            </div>
            <Field label="Harga Mulai (Rp)" name="basePrice" type="number" min={0} defaultValue={editing.basePrice} required />
            <Field label="Biaya Diagnosa (Rp)" name="diagnosisFee" type="number" min={0} defaultValue={editing.diagnosisFee} required />
            <Field label="Estimasi (hari)" name="estimatedDays" type="number" min={1} defaultValue={editing.estimatedDays} required />
            <div className="sm:col-span-2">
              <Field label="Deskripsi" name="description" defaultValue={editing.description} required minLength={5} />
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
