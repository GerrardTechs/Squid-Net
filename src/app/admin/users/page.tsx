'use client';
import { useState } from 'react';
import { Field, Modal, StatusBanner, useAction } from '@/components/admin/common';
import { IconPlus, IconSearch } from '@/components/Icons';
import { SkeletonList } from '@/components/Motion';
import { useAuthFetch } from '@/lib/useFetch';
import { useAuth } from '@/lib/auth';

type UserRow = {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
};

const ROLES = ['CUSTOMER', 'STAFF_GUDANG', 'TEKNISI', 'ADMIN'];

export default function AdminUsersPage() {
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const q = new URLSearchParams([
    ...(roleFilter ? [['role', roleFilter]] : []),
    ...(search.trim() ? [['search', search.trim()]] : []),
  ]).toString();

  const { data, loading, error, load } = useAuthFetch<UserRow[]>(`/api/users${q ? `?${q}` : ''}`);
  const { run, busy, note, clearNote } = useAction(load);
  const { user: currentUser } = useAuth();

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const body = Object.fromEntries([...f].filter(([, v]) => v !== ''));
    const ok = await run('/api/users', 'POST', body, 'Akun pengguna berhasil dibuat ✓');
    if (ok) {
      form.reset();
      setCreateOpen(false);
    }
  }

  return (
    <div className="animate-fade space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Akses &amp; Tim</p>
          <h1 className="text-2xl font-black sm:text-3xl">Manajemen Pengguna</h1>
        </div>
        <button type="button" className="btn" onClick={() => setCreateOpen(true)}>
          <IconPlus /> Tambah Staf / Akun
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input className="field !pl-10" placeholder="Cari nama atau email..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="field" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">Semua role</option>
          {ROLES.map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>

      <StatusBanner note={note} error={error} onClear={clearNote} />

      {loading && !data ? (
        <SkeletonList count={3} />
      ) : !data?.length ? (
        <div className="card py-10 text-center text-sm text-muted">Tidak ada pengguna ditemukan.</div>
      ) : (
        <div className="space-y-3">
          {data.map((u) => {
  const uid = u.id ?? u._id ?? '';
  const isSelf = Boolean(currentUser && (currentUser.id === uid || (currentUser as { _id?: string })._id === uid));

  return (
    <div key={uid} className="card flex flex-wrap items-center justify-between gap-3">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold">{u.name}</p>
          <span className={`badge ${u.isActive ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400' : 'bg-red-500/12 text-red-500'}`}>
            {u.isActive ? 'Aktif' : 'Nonaktif'}
          </span>
        </div>
        <p className="text-xs text-muted">{u.email}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          className="field !w-auto py-1.5 text-xs font-bold"
          value={u.role}
          disabled={busy || isSelf}
          onChange={(e) => void run(`/api/users/${uid}/role`, 'PATCH', { role: e.target.value }, 'Role diperbarui ✓')}
        >
          {ROLES.map((r) => <option key={r}>{r}</option>)}
        </select>

        <button
          type="button"
          className={`ghost py-1.5 text-xs ${u.isActive ? 'text-amber-400' : 'text-emerald-600'}`}
          disabled={busy || isSelf}
          onClick={() => void run(`/api/users/${uid}/status`, 'PATCH', { isActive: !u.isActive }, 'Status akun diperbarui ✓')}
        >
          {u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
        </button>

        {!isSelf && (
          <button
            type="button"
            className="ghost py-1.5 text-xs text-red-500"
            disabled={busy}
            onClick={() =>
              confirm(`Hapus permanen akun "${u.name}" (${u.email})?`) &&
              void run(`/api/users/${uid}`, 'DELETE', undefined, 'Akun pengguna dihapus ✓')
            }
          >
            Hapus
          </button>
        )}
      </div>
    </div>
  );
})}
        </div>
      )}

      <Modal open={createOpen} title="Tambah Akun Baru" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-3">
          <Field label="Nama Lengkap" name="name" required minLength={2} />
          <Field label="Email" name="email" type="email" required />
          <Field label="Password (min. 8 karakter)" name="password" type="password" required minLength={8} />
          <label className="block space-y-1 text-xs font-semibold text-muted">
            <span>Role</span>
            <select className="field" name="role" defaultValue="TEKNISI">
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="ghost" onClick={() => setCreateOpen(false)}>Batal</button>
            <button className="btn" disabled={busy}>{busy ? 'Menyimpan…' : 'Buat Akun'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
