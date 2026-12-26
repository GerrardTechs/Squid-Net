'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SectionBackdrop } from '@/components/SectionBackdrop';
import { api, rupiah } from '@/lib/api';
import { useAuth } from '@/lib/auth';

type ServiceItem = {
  id?: string;
  _id?: string;
  code?: string;
  name: string;
  description?: string;
  basePrice?: number;
  estimatedDuration?: string;
  imageUrl?: string;
};

export default function ServicesPage() {
  const { user } = useAuth();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ServiceItem | null>(null);

  // Form Booking Tiket
  const [deviceType, setDeviceType] = useState('PC Desktop / Gaming');
  const [deviceModel, setDeviceModel] = useState('');
  const [issue, setIssue] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const waNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '6281929967726';

  useEffect(() => {
    void (async () => {
      try {
        const res = await api<ServiceItem[]>('/api/services');
        if (res.success && Array.isArray(res.data)) {
          setServices(res.data);
          if (res.data.length) setSelected(res.data[0]);
        }
      } catch {
        setServices([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!issue.trim()) {
      setFeedback({ type: 'err', msg: 'Mohon jelaskan keluhan atau kebutuhan rakit/upgrade kamu.' });
      return;
    }

    if (!user) {
      // Jika belum login, arahkan ke WhatsApp agar tetap bisa langsung booking
      const text = `Halo SQUID.NET, saya mau booking layanan *${selected?.name || 'Service PC'}*.\nPerangkat: ${deviceType} (${deviceModel || '-'})\nKeluhan: ${issue}\nKontak: ${phone || '-'}`;
      window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`, '_blank');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api('/api/tickets', {
        method: 'POST',
        body: JSON.stringify({
          serviceId: selected?.id || selected?._id,
          deviceType,
          deviceModel,
          complaint: issue,
          notes: issue,
          phone,
        }),
      });
      if (!res.success) throw new Error(res.message || 'Gagal membuat tiket servis.');
      setFeedback({
        type: 'ok',
        msg: 'Tiket servis berhasil dibuat! Kamu bisa memantau progresnya di halaman Pesanan/Tiket.',
      });
      setDeviceModel('');
      setIssue('');
    } catch (err) {
      setFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Terjadi kesalahan saat mengirim booking.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative left-1/2 min-h-screen w-screen -translate-x-1/2 overflow-x-hidden pb-20">
      {/* Header Banner */}
      <section className="relative isolate border-b border-cyan-400/15 py-14 sm:py-16">
        <SectionBackdrop imageSrc="/images/bg-service.jpg" photoOpacity="opacity-35" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="font-display text-xs font-bold tracking-[0.25em] text-[#00e5ff]">
            BENGKEL RESMI SQUID.NET
          </p>
          <h1 className="font-display mt-2 text-3xl font-black uppercase tracking-wide text-white sm:text-4xl">
            JASA SERVICE <span className="text-[#00e5ff]">&amp; RAKIT PC</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Pilih layanan yang dibutuhkan, buat tiket online, lalu pantau status diagnosa hingga
            unit siap diambil secara transparan.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Kiri: Daftar Layanan */}
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-display text-sm font-black tracking-widest text-slate-300">
              1. PILIH JENIS LAYANAN
            </h2>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="card h-32 animate-pulse bg-cyan-500/5" />
                ))}
              </div>
            ) : services.length === 0 ? (
              <div className="card text-sm text-slate-400">
                Belum ada layanan terdaftar. Silakan isi form di samping untuk konsultasi langsung.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {services.map((srv) => {
                  const sid = srv.id || srv._id || srv.name;
                  const isActive = (selected?.id || selected?._id || selected?.name) === sid;
                  return (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => setSelected(srv)}
                      className={`clip-card-tr flex flex-col justify-between border p-5 text-left transition-all ${
                        isActive
                          ? 'border-[#00e5ff] bg-[#071a2e]/95 shadow-[0_0_28px_rgba(0,229,255,0.2)]'
                          : 'border-cyan-400/20 bg-[#0b1322]/85 hover:border-cyan-400/50'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-[10px] font-bold tracking-widest text-cyan-300">
                            {srv.code || 'SERVICE'}
                          </span>
                          <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                            ⏱ {srv.estimatedDuration || '1-2 Hari'}
                          </span>
                        </div>
                        <h3 className="font-display mt-2 text-base font-black text-white">
                          {srv.name}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-slate-300">
                          {srv.description || 'Penanganan teknisi berpengalaman dengan pengecekan menyeluruh.'}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                        <span className="font-display text-base font-black text-[#00e5ff]">
                          {rupiah(srv.basePrice ?? 50000)}
                        </span>
                        <span className="text-[11px] font-bold text-slate-300">
                          {isActive ? '✓ Dipilih' : 'Pilih →'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Kanan: Form Booking */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-cyan-400/30 bg-[#07101f]/90 p-6 backdrop-blur-xl shadow-[0_0_35px_rgba(0,229,255,0.1)]">
              <p className="font-display text-xs font-bold tracking-[0.2em] text-[#00e5ff]">
                2. FORM BOOKING TIKET
              </p>
              <h2 className="font-display mt-1 text-xl font-black text-white">
                {selected ? selected.name : 'Konsultasi & Booking'}
              </h2>
              {selected && (
                <p className="mt-1 text-xs text-slate-400">
                  Estimasi mulai <b className="text-[#00e5ff]">{rupiah(selected.basePrice ?? 50000)}</b> ·{' '}
                  {selected.estimatedDuration || '1-2 Hari'}
                </p>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-300">
                    Jenis Perangkat
                  </label>
                  <select
                    value={deviceType}
                    onChange={(e) => setDeviceType(e.target.value)}
                    className="field"
                  >
                    <option value="PC Desktop / Gaming">PC Desktop / Gaming</option>
                    <option value="Laptop / Notebook">Laptop / Notebook</option>
                    <option value="Rakit PC Baru">Rakit PC Baru</option>
                    <option value="Konsol PS3 / PS4">Konsol PS3 / PS4</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-300">
                    Merk / Spesifikasi Singkat
                  </label>
                  <input
                    value={deviceModel}
                    onChange={(e) => setDeviceModel(e.target.value)}
                    placeholder="Contoh: ASUS TUF F15 / PC Ryzen 5 5600"
                    className="field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-300">
                    Keluhan / Kebutuhan *
                  </label>
                  <textarea
                    rows={4}
                    value={issue}
                    onChange={(e) => setIssue(e.target.value)}
                    placeholder="Jelaskan kendala (contoh: overheating saat main game, minta cleaning + repaste, atau budget rakit PC 8 juta)..."
                    className="field resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-300">
                    Nomor WhatsApp Aktif
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="field"
                  />
                </div>

                {feedback && (
                  <div
                    className={`rounded-xl border p-3 text-xs font-semibold ${
                      feedback.type === 'ok'
                        ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                        : 'border-red-400/40 bg-red-500/15 text-red-200'
                    }`}
                  >
                    {feedback.msg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn clip-tactical w-full !rounded-none !py-3.5 font-display text-xs tracking-wider"
                >
                  {submitting
                    ? 'MENGIRIM TIKET...'
                    : user
                      ? '▶ BUAT TIKET SERVIS'
                      : '▶ BOOKING VIA WHATSAPP'}
                </button>

                {!user && (
                  <p className="text-center text-[11px] text-slate-400">
                    Ingin pantau progres tiket langsung di web?{' '}
                    <Link href="/login?next=/services" className="font-bold text-[#00e5ff] hover:underline">
                      Masuk dulu di sini
                    </Link>
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}