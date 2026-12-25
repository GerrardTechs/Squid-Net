'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import { errorText, useAuth } from '@/lib/auth';
import type { Service } from './ServiceCard';

export function BookingForm({ service }: { service: Service }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) {
    return (
      <div className="card space-y-3">
        <div className="skeleton h-6 w-1/2" />
        <div className="skeleton h-10 w-full" />
        <div className="skeleton h-10 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="card space-y-4 p-6">
        <h2 className="text-xl font-black">Booking Online</h2>
        <p className="text-sm text-muted">
          Masuk ke akun pelanggan terlebih dahulu agar kamu bisa memantau progres diagnosa, rincian biaya, dan pembayaran secara online.
        </p>
        <Link className="btn w-full" href={`/login?next=/services/${service.slug}`}>
          Masuk untuk Booking
        </Link>
      </div>
    );
  }

  if (user.role !== 'CUSTOMER') {
    return (
      <div className="card p-6 text-sm text-muted">
        Form booking hanya dapat digunakan oleh akun pelanggan (`CUSTOMER`).
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? '').trim();
    setBusy(true);
    setError('');
    try {
      const r = await api<{ id: string }>('/api/service-tickets', {
        method: 'POST',
        body: JSON.stringify({
          serviceId: service._id,
          customerDetails: { fullName: get('fullName'), phoneNumber: get('phoneNumber') },
          device: {
            type: get('type'),
            brand: get('brand'),
            model: get('model'),
            ...(get('serialNumber') && { serialNumber: get('serialNumber') }),
          },
          complaint: get('complaint'),
        }),
      });
      if (r.success) return router.push(`/my-services/${r.data.id}`);
      setError(errorText(r));
    } catch {
      setError('Server tidak bisa dihubungi.');
    }
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-6">
      <div>
        <h2 className="text-xl font-black">Form Booking Servis</h2>
        <p className="text-xs text-muted">Isi detail perangkatmu dengan lengkap agar teknisi lebih cepat mendiagnosa.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-semibold text-muted">
          Nama Lengkap
          <input className="field" name="fullName" defaultValue={user.name} required />
        </label>
        <label className="space-y-1 text-xs font-semibold text-muted">
          No. WhatsApp
          <input className="field" name="phoneNumber" defaultValue={user.phoneNumber ?? ''} required placeholder="08xxxxxxxxxx" />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1 text-xs font-semibold text-muted">
          Jenis Perangkat
          <select className="field" name="type">
            {service.deviceTypes.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-xs font-semibold text-muted">
          Merek
          <input className="field" name="brand" required placeholder="ASUS / Lenovo / Custom" />
        </label>
        <label className="space-y-1 text-xs font-semibold text-muted">
          Model / Tipe
          <input className="field" name="model" required placeholder="ROG / ThinkPad" />
        </label>
      </div>

      <label className="block space-y-1 text-xs font-semibold text-muted">
        Serial Number (Opsional)
        <input className="field" name="serialNumber" placeholder="Nomor seri perangkat bila ada" />
      </label>

      <label className="block space-y-1 text-xs font-semibold text-muted">
        Keluhan / Masalah
        <textarea
          className="field"
          name="complaint"
          required
          minLength={10}
          rows={4}
          placeholder="Ceritakan kendala perangkat minimal 10 karakter..."
        />
      </label>

      {error && (
        <p role="alert" className="rounded-xl bg-red-500/12 px-3.5 py-2.5 text-xs font-semibold text-red-500">
          {error}
        </p>
      )}

      <button className="btn w-full py-3" disabled={busy}>
        {busy ? 'Membuat Tiket…' : 'Buat Tiket Servis'}
      </button>
    </form>
  );
}
