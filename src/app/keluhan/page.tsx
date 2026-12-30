'use client';
import Link from 'next/link';
import { useState } from 'react';
import { SectionBackdrop } from '@/components/SectionBackdrop';
import { api } from '@/lib/api';

const CATEGORIES = [
  'Pelayanan Warnet',
  'Kendala PC / PS / Koneksi',
  'Bug / Kendala Website',
  'Saran & Masukan',
] as const;

type Category = (typeof CATEGORIES)[number];

export default function KeluhanPage() {
  const [category, setCategory] = useState<Category>('Pelayanan Warnet');
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const waNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '6281929967726';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const trimmedMsg = message.trim();
    if (trimmedMsg.length < 5) {
      setFeedback({ type: 'err', msg: 'Detail keluhan atau saran minimal 5 karakter.' });
      return;
    }

    setBusy(true);
    try {
      const res = await api('/api/feedback', {
        method: 'POST',
        body: JSON.stringify({
          category,
          name: name.trim(),
          location: location.trim(),
          contact: contact.trim(),
          message: trimmedMsg,
        }),
      });

      if (!res.success) {
        throw new Error(res.message || 'Gagal mengirim laporan.');
      }

      setFeedback({
        type: 'ok',
        msg: res.message || 'Terima kasih! Laporan kamu sudah diteruskan ke tim SQUID.NET.',
      });
      setName('');
      setLocation('');
      setContact('');
      setMessage('');
    } catch (err) {
      setFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Terjadi kesalahan saat mengirim laporan.',
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative left-1/2 min-h-screen w-screen -translate-x-1/2 overflow-x-hidden pb-20">
      {/* Header Banner */}
      <section className="relative isolate border-b border-cyan-400/15 py-14 sm:py-16">
        <SectionBackdrop imageSrc="/images/bg-hero.jpg" photoOpacity="opacity-30" />
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="font-display text-xs font-bold tracking-[0.25em] text-[#00e5ff]">
            PUSAT BANTUAN &amp; MASUKAN
          </p>
          <h1 className="font-display mt-2 text-3xl font-black uppercase tracking-wide text-white sm:text-4xl">
            KELUHAN <span className="text-[#00e5ff]">&amp; SARAN</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Ada kendala PC/PS, pelayanan kurang nyaman, atau menemukan bug di website? Kirim
            laporan langsung ke tim pengelola SQUID.NET — bisa anonim tanpa perlu login.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Kiri: Form Laporan */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-cyan-400/30 bg-[#07101f]/90 p-6 backdrop-blur-xl shadow-[0_0_35px_rgba(0,229,255,0.1)] sm:p-7">
              <p className="font-display text-xs font-bold tracking-[0.2em] text-[#00e5ff]">
                FORM LAPORAN LANGSUNG
              </p>
              <h2 className="font-display mt-1 text-xl font-black text-white">
                Sampaikan Kendala atau Masukanmu
              </h2>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-300">
                    Kategori Laporan
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="field"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-300">
                      Nama (Opsional)
                    </label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={60}
                      placeholder="Boleh dikosongkan (Anonim)"
                      className="field"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-300">
                      No. PC / Area (Opsional)
                    </label>
                    <input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      maxLength={40}
                      placeholder="Contoh: PC VIP 04 / PS4 / Website"
                      className="field"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-300">
                    No. WhatsApp / Kontak (Opsional)
                  </label>
                  <input
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    maxLength={40}
                    placeholder="Isi jika ingin dihubungi kembali (08xxxxxxxxxx)"
                    className="field"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-300">
                      Detail Keluhan / Saran *
                    </label>
                    <span className="text-[11px] text-slate-400">{message.length}/1000</span>
                  </div>
                  <textarea
                    rows={5}
                    required
                    minLength={5}
                    maxLength={1000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Jelaskan kejadiannya secara singkat (contoh: mouse PC 04 double click, koneksi lag, atau tombol checkout error)..."
                    className="field resize-none"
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
                  disabled={busy}
                  className="btn clip-tactical w-full !rounded-none !py-3.5 font-display text-xs tracking-wider"
                >
                  {busy ? 'MENGIRIM LAPORAN...' : '▶ KIRIM LAPORAN'}
                </button>

                <p className="text-center text-[11px] text-slate-400">
                  Dibatasi maksimal 3 laporan per 15 menit untuk mencegah spam.
                </p>
              </form>
            </div>
          </div>

          {/* Kanan: Info Tambahan */}
          <div className="space-y-4 lg:col-span-5">
            <div className="clip-card-tr border border-cyan-400/20 bg-[#0b1322]/85 p-5">
              <p className="font-display text-[11px] font-bold tracking-widest text-[#00e5ff]">
                INFO PENTING
              </p>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-300">
                <li>
                  • Laporan dikirim langsung ke pengelola SQUID.NET secara <b>real-time</b>.
                </li>
                <li>
                  • Kamu tidak wajib mengisi nama atau kontak jika ingin melapor secara{' '}
                  <b>anonim</b>.
                </li>
                <li>
                  • Untuk masalah perbaikan unit atau cek progres servis, silakan gunakan halaman{' '}
                  <Link href="/services" className="font-bold text-[#00e5ff] hover:underline">
                    Jasa Service
                  </Link>
                  .
                </li>
              </ul>
            </div>

            <div className="clip-card-tr border border-emerald-400/25 bg-[#0b1322]/85 p-5">
              <p className="font-display text-[11px] font-bold tracking-widest text-emerald-300">
                BUTUH RESPON CEPAT?
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Kalau sedang berada di arena dan butuh bantuan mendesak di PC/PS, langsung hubungi
                operator atau chat WhatsApp kami.
              </p>
              <a
                href={`https://wa.me/${waNumber}`}
                target="_blank"
                rel="noreferrer"
                className="ghost clip-tactical mt-4 inline-flex !rounded-none !border-emerald-400/40 !px-4 !py-2.5 font-display text-xs tracking-wider text-emerald-300"
              >
                CHAT WHATSAPP OPERATOR
              </a>
              <p className="mt-3 text-[11px] text-slate-400">
                Jl. Laksamana Malahayati No. 16, Pesawahan, Telukbetung Selatan, Bandar Lampung
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}