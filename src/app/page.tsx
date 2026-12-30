'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SectionBackdrop } from '@/components/SectionBackdrop';
import { api, rupiah } from '@/lib/api';

type BannerPlacement = 'PRIMARY' | 'ANNOUNCEMENT' | 'SECONDARY';

type Banner = {
  id?: string;
  _id?: string;
  title?: string;
  subtitle?: string;
  badge?: string;
  endDate?: string;
  placement?: BannerPlacement;
  image?: { url: string };
  imageUrl?: string;
  linkUrl?: string;
  isActive?: boolean;
};

type ServiceItem = {
  id?: string;
  _id?: string;
  code?: string;
  name: string;
  description?: string;
  basePrice?: number;
  estimatedDays?: number;
  estimatedDuration?: string;
  image?: { url: string };
  imageUrl?: string;
};

type ZoneKey = 'vip' | 'ac' | 'regular' | 'ps';

type ZoneData = {
  tabLabel: string;
  eyebrow: string;
  title: string;
  cardTitle: string;
  badge: string;
  startPriceLabel: string;
  ctaLabel: string;
  subtitle: string;
  tariffs: { label: string; price: string; badge?: string }[];
};

const ZONES: Record<ZoneKey, ZoneData> = {
  vip: {
    tabLabel: 'PC VIP',
    eyebrow: 'ARENA KOMPETITIF 165HZ',
    title: 'Daftar Tarif PC VIP',
    cardTitle: 'PC VIP ARENA',
    badge: 'VIP 165HZ',
    startPriceLabel: 'Rp 7K / jam',
    ctaLabel: 'Pilih VIP',
    subtitle: 'Monitor 165Hz, kursi gaming ergonomis, headset surround, dan koneksi stabil bebas lag.',
    tariffs: [
      { label: 'Reguler / Jam', price: 'Rp 7.000' },
      { label: 'Paket 3 Jam', price: 'Rp 20.000', badge: 'FAVORIT' },
      { label: 'Member / Jam', price: 'Rp 6.000' },
      { label: 'Paket Malam (21.00–03.00)', price: 'Rp 25.000' },
    ],
  },
  ac: {
    tabLabel: 'PC AC',
    eyebrow: 'MABAR NYAMAN',
    title: 'Daftar Tarif PC AC Comfort',
    cardTitle: 'PC AC COMFORT',
    badge: 'AC + COMFORT',
    startPriceLabel: 'Rp 6K / jam',
    ctaLabel: 'Pilih AC',
    subtitle: 'Ruangan full AC adem dan nyaman buat mabar santai berjam-jam tanpa gerah.',
    tariffs: [
      { label: 'Reguler / Jam', price: 'Rp 6.000' },
      { label: 'Paket 3 Jam', price: 'Rp 12.000' },
      { label: 'Member / Jam', price: 'Rp 18.000', badge: 'FAVORIT' },
      { label: 'Paket Malam (21.00–03.00)', price: 'Rp 25.000' },
    ],
  },
  regular: {
    tabLabel: 'PC REGULAR',
    eyebrow: 'MABAR HEMAT',
    title: 'Daftar Tarif PC Regular',
    cardTitle: 'PC REGULAR',
    badge: 'HEMAT',
    startPriceLabel: 'Rp 5K / jam',
    ctaLabel: 'Pilih Reg',
    subtitle: 'Pilihan pas buat mabar Valorant, Dota 2, PB, GTA V, hingga tugas harian cepat.',
    tariffs: [
      { label: 'Reguler / Jam', price: 'Rp 5.000' },
      { label: 'Paket 3 Jam', price: 'Rp 15.000' },
      { label: 'Member / Jam', price: 'Rp 4.500' },
      { label: 'Paket Malam (21.00–03.00)', price: 'Rp 25.000', badge: 'HEMAT' },
    ],
  },
  ps: {
    tabLabel: 'PS3 & PS4',
    eyebrow: 'LOUNGE MABAR SANTAI',
    title: 'Daftar Tarif PS3 & PS4',
    cardTitle: 'PS3 & PS4',
    badge: 'CONSOLE',
    startPriceLabel: 'Rp 7K / jam',
    ctaLabel: 'Lounge',
    subtitle: 'Sofa empuk & TV layar besar buat tanding bola FC/PES, racing, dan fighting bareng teman di Telukbetung.',
    tariffs: [
      { label: 'PS3 / Jam', price: 'Rp 7.000' },
      { label: 'PS4 / Jam', price: 'Rp 8.000', badge: 'FAVORIT' },
      { label: 'Paket 3 Jam PS3', price: 'Rp 16.000' },
      { label: 'Paket 3 Jam PS4', price: 'Rp 18.000' },
    ],
  },
};

const FALLBACK_SERVICES: ServiceItem[] = [
  {
    code: 'SRV-CLEAN',
    name: 'Cleaning & Repaste Pro',
    description: 'Pembersihan debu menyeluruh, ganti thermal paste premium, dan cek suhu full-load.',
    basePrice: 75000,
    estimatedDuration: '1 Hari',
  },
  {
    code: 'SRV-RAKIT',
    name: 'Rakit PC Custom & Cable Mgmt',
    description: 'Perakitan PC gaming/editing rapi, instalasi OS, driver, stress-test stabilitas & BIOS tuning.',
    basePrice: 150000,
    estimatedDuration: '1-2 Hari',
  },
  {
    code: 'SRV-UPGRD',
    name: 'Upgrade SSD/RAM & Troubleshoot',
    description: 'Clone sistem ke SSD NVMe, tambah RAM dual-channel, hingga perbaikan blue screen & lemot.',
    basePrice: 50000,
    estimatedDuration: '1 Hari',
  },
];

export default function HomePage() {
  const [zone, setZone] = useState<ZoneKey>('ps');
  const [gameReq, setGameReq] = useState('');
  const [banners, setBanners] = useState<Banner[]>([]);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [bannerPaused, setBannerPaused] = useState(false);
  const [services, setServices] = useState<ServiceItem[]>(FALLBACK_SERVICES);
  const [zonesMap, setZonesMap] = useState<Record<ZoneKey, ZoneData>>(ZONES);
  const [announcements, setAnnouncements] = useState<Banner[]>([]);
const [secondaryBanners, setSecondaryBanners] = useState<Banner[]>([]);

  const waNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '6281929967726';
  const gmapsUrl = process.env.NEXT_PUBLIC_GMAPS_URL || '';
  const gmapsEmbedUrl = process.env.NEXT_PUBLIC_GMAPS_EMBED_URL || '';

  useEffect(() => {
    void (async () => {
      try {
        const b = await api<Banner[]>('/api/banners');
        if (b.success && Array.isArray(b.data)) {
          const active = b.data.filter((x) => x.isActive !== false);
          const primary = active.filter(
            (x) => (x.placement ?? 'PRIMARY') === 'PRIMARY' && (x.image?.url || x.imageUrl)
          );
          const info = active.filter((x) => x.placement === 'ANNOUNCEMENT');
          const secondary = active.filter(
            (x) => x.placement === 'SECONDARY' && (x.image?.url || x.imageUrl)
          );
          setBanners(primary);
          setAnnouncements(info);
          setSecondaryBanners(secondary);
        }
      } catch {
        // Fallback ke Hero default
      }

      try {
        const s = await api<ServiceItem[]>('/api/services');
        if (s.success && Array.isArray(s.data) && s.data.length) {
          setServices(s.data.slice(0, 3));
        }
      } catch {
        // Pakai fallback services
      }

      try {
        const a = await api<Array<Partial<ZoneData> & { key: ZoneKey }>>('/api/arenas');
        if (a.success && Array.isArray(a.data) && a.data.length) {
          setZonesMap((prev) => {
            const next = { ...prev };
            for (const item of a.data!) {
              if (item.key in next) {
                next[item.key] = {
                  ...next[item.key],
                  ...(item.tabLabel && { tabLabel: item.tabLabel }),
                  ...(item.eyebrow && { eyebrow: item.eyebrow }),
                  ...(item.title && { title: item.title }),
                  ...(item.cardTitle && { cardTitle: item.cardTitle }),
                  ...(item.badge && { badge: item.badge }),
                  ...(item.startPriceLabel && { startPriceLabel: item.startPriceLabel }),
                  ...(item.ctaLabel && { ctaLabel: item.ctaLabel }),
                  ...(item.subtitle && { subtitle: item.subtitle }),
                  ...(Array.isArray(item.tariffs) && item.tariffs.length > 0 && { tariffs: item.tariffs }),
                };
              }
            }
            return next;
          });
        }
      } catch {
        // Pakai fallback ZONES lokal
      }
    })();
  }, []);

  useEffect(() => {
    if (banners.length <= 1 || bannerPaused) return;
    const t = setInterval(() => {
      setBannerIdx((i) => (i + 1) % banners.length);
    }, 5000);
    return () => clearInterval(t);
  }, [banners.length, bannerPaused]);

  const activeZone = zonesMap[zone];
  const safeBannerIdx = banners.length > 0 ? bannerIdx % banners.length : 0;
  const hasAnyBannerText = banners.some((b) => b.badge || b.title || b.subtitle);

  function selectZoneAndScroll(key: ZoneKey) {
    setZone(key);
    setTimeout(() => {
      const el = document.getElementById('tarif');
      if (!el) return;
      const y = el.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }, 50);
  }

  function handleRequestGame(e: React.FormEvent) {
    e.preventDefault();
    const text = gameReq.trim()
      ? `Halo SQUID.NET, saya mau request instalasi game: ${gameReq.trim()}`
      : 'Halo SQUID.NET, saya mau tanya ketersediaan PC/PS hari ini.';
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`, '_blank');
  }

  return (
    <main className="relative left-1/2 w-screen -translate-x-1/2 overflow-x-hidden">
      {/* =======================================================
          SECTION 1: HERO (Background Foto 2: bg-hero.jpg)
         ======================================================= */}
      <section className="relative isolate flex min-h-[calc(100vh-4rem)] items-center py-20 sm:py-28">
        <SectionBackdrop imageSrc="/images/bg-hero.jpg" photoOpacity="opacity-35" />

        {/* Dekorasi panah taktis di sisi kanan */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-1/2 hidden -translate-y-1/2 select-none font-display text-7xl font-black tracking-tighter text-cyan-400/10 lg:block"
        >
          &gt;&gt;&gt;
        </div>

        <div className="mx-auto w-full max-w-6xl px-4 text-center sm:px-6">
        {banners.length > 0 ? (
  <div
    onMouseEnter={() => setBannerPaused(true)}
    onMouseLeave={() => setBannerPaused(false)}
    className="group relative mx-auto mb-8 max-w-4xl overflow-hidden rounded-2xl border border-cyan-400/30 bg-[#07101f]/90 text-left shadow-[0_0_40px_rgba(0,229,255,0.18)]"
  >
    {/* Area Gambar: Crossfade + Subtle Zoom */}
    <div className="relative aspect-[16/7] max-h-[340px] w-full overflow-hidden bg-[#040812] sm:aspect-[8/3]">
  {/* Track Geser Samping */}
  <div
    className="flex h-full w-full transition-transform duration-700 ease-out"
    style={{ transform: `translateX(-${safeBannerIdx * 100}%)` }}
  >
    {banners.map((b, i) => {
      const img = b.image?.url || b.imageUrl || '';
      const link = b.linkUrl?.trim() || '';
      const isExternal = link.startsWith('http');
      const isActive = i === safeBannerIdx;

      const imgEl = (
        <img
          src={img}
          alt={b.title || `Banner SQUID.NET ${i + 1}`}
          className="h-full w-full object-cover"
        />
      );

      return (
        <div
          key={b.id ?? b._id ?? i}
          aria-hidden={!isActive}
          className="h-full w-full shrink-0"
        >
          {link ? (
            <a
              href={link}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noreferrer' : undefined}
              tabIndex={isActive ? 0 : -1}
              className="block h-full w-full"
            >
              {imgEl}
            </a>
          ) : (
            imgEl
          )}
        </div>
      );
    })}
  </div>

  {/* Panah Kiri / Kanan (muncul saat hover, jika banner > 1) */}
  {banners.length > 1 && (
    <>
      <button
        type="button"
        aria-label="Banner sebelumnya"
        onClick={() => setBannerIdx((safeBannerIdx - 1 + banners.length) % banners.length)}
        className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-cyan-400/40 bg-[#040812]/70 text-cyan-300 opacity-0 backdrop-blur-sm transition hover:bg-[#00e5ff] hover:text-[#040812] group-hover:opacity-100"
      >
        ‹
      </button>
      <button
        type="button"
        aria-label="Banner berikutnya"
        onClick={() => setBannerIdx((safeBannerIdx + 1) % banners.length)}
        className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-cyan-400/40 bg-[#040812]/70 text-cyan-300 opacity-0 backdrop-blur-sm transition hover:bg-[#00e5ff] hover:text-[#040812] group-hover:opacity-100"
      >
        ›
      </button>
    </>
  )}

  {/* Indikator Titik (Dots) */}
  {banners.length > 1 && (
    <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/50 px-3 py-1.5 backdrop-blur-sm">
      {banners.map((b, i) => (
        <button
          key={b.id ?? b._id ?? i}
          type="button"
          aria-label={`Lihat banner ${i + 1}`}
          onClick={() => setBannerIdx(i)}
          className={`h-2 rounded-full transition-all duration-300 ${
            i === safeBannerIdx
              ? 'w-6 bg-[#00e5ff] shadow-[0_0_10px_rgba(0,229,255,0.6)]'
              : 'w-2 bg-white/40 hover:bg-white/75'
          }`}
        />
      ))}
    </div>
  )}
</div>

    {/* Area Teks: Fade Sinkron tanpa Tinggi Lompat */}
    {hasAnyBannerText && (
      <div className="grid border-t border-cyan-400/20 px-5 py-3.5 text-center">
        {banners.map((b, i) => {
          const isActive = i === safeBannerIdx;
          return (
            <div
              key={b.id ?? b._id ?? i}
              aria-hidden={!isActive}
              className={`col-start-1 row-start-1 transition-all duration-500 ease-in-out ${
                isActive
                  ? 'translate-y-0 opacity-100'
                  : 'pointer-events-none translate-y-1 opacity-0'
              }`}
            >
              {b.badge && (
                <span className="mb-1 inline-block rounded bg-[#00e5ff]/20 px-2 py-0.5 font-display text-[10px] font-bold tracking-widest text-[#00e5ff]">
                  {b.badge}
                </span>
              )}
              {b.title && (
                <p className="font-display text-sm font-black tracking-wide text-white sm:text-base">
                  {b.title}
                </p>
              )}
              {b.subtitle && (
                <p className="mt-0.5 text-xs text-slate-300">{b.subtitle}</p>
              )}
            </div>
          );
        })}
      </div>
    )}
  </div>
) : null}

          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-[#0b1322]/80 px-4 py-1.5 text-xs font-semibold text-cyan-300 backdrop-blur-md">
            <span className="text-amber-400">★ 4.3</span>
            <span>117+ Ulasan Google · Telukbetung, Bandar Lampung</span>
          </div>

          <h1 className="font-display mx-auto mt-6 max-w-4xl text-4xl font-black uppercase leading-tight tracking-wide text-white sm:text-6xl">
            NEXT-GEN GAMING ARENA{' '}
            <span className="bg-gradient-to-r from-[#00e5ff] to-[#3b82f6] bg-clip-text text-transparent">
              &amp; PC SERVICE HUB
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Rasakan pengalaman mabar maksimal di PC Regular, PC AC &amp; VIP 165Hz, rental PS3/PS4,
            jasa service laptop &amp; rakit PC transparan, serta toko komponen bergaransi resmi.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#tarif"
              className="btn clip-tactical !rounded-none !px-6 !py-3.5 font-display text-xs tracking-wider"
            >
              ▶ LIHAT TARIF WARNET
            </a>
            <Link
              href="/services"
              className="ghost clip-tactical !rounded-none !border-cyan-400/35 !px-6 !py-3.5 font-display text-xs tracking-wider text-cyan-300"
            >
              BOOKING SERVICE PC
            </Link>
          </div>
        </div>
      </section>

      {/* =======================================================
          SECTION 2: ABOUT / SQUID.NET ARENA (Background Foto 4: bg-arena.jpg)
         ======================================================= */}
      <section id="arena" className="relative isolate border-t border-cyan-400/15 py-20 sm:py-24">
        <SectionBackdrop imageSrc="/images/bg-arena.jpg" photoOpacity="opacity-30" />

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="font-display text-xs font-bold tracking-[0.25em] text-[#00e5ff]">ABOUT</p>
            <h2 className="font-display mt-2 text-3xl font-black tracking-wide text-white sm:text-4xl">
              SQUID.NET ARENA
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Berlokasi strategis di <b className="text-white">Jl. Laksamana Malahayati No. 16, Telukbetung Selatan</b>,
              SQUID.NET hadir sebagai markas gamer Bandar Lampung. Tersedia zona PC Regular, PC AC
              Comfort, PC VIP layar lega, hingga ruang santai PS3 &amp; PS4.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="mt-7 flex flex-wrap gap-2.5">
            {(['vip', 'ac', 'regular', 'ps'] as const).map((key) => (
              <button
                key={key}
                onClick={() => setZone(key)}
                className={`clip-tactical font-display px-4 py-2 text-xs font-bold tracking-wider transition-all ${
                  zone === key
                    ? 'bg-[#00e5ff] text-[#040812] shadow-[0_0_20px_rgba(0,229,255,0.4)]'
                    : 'border border-cyan-400/25 bg-[#0b1322]/80 text-slate-300 hover:border-cyan-400'
                }`}
              >
                {zonesMap[key].tabLabel}
              </button>
            ))}
          </div>

          {/* 4 Zone Cards — Grid 2x2 */}
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* PC VIP */}
            <button
              type="button"
              onClick={() => selectZoneAndScroll('vip')}
              className={`clip-card-tr group relative flex min-h-[260px] flex-col justify-between overflow-hidden border p-6 text-left transition-transform hover:-translate-y-1.5 ${
                zone === 'vip'
                  ? 'border-red-400 ring-2 ring-red-500/50'
                  : 'border-red-500/40'
              } bg-gradient-to-b from-red-500/90 via-red-700/85 to-[#1a0508]/95`}
            >
              <span className="w-fit rounded bg-black/45 px-2.5 py-1 font-display text-[10px] font-bold tracking-widest text-red-200">
                {zonesMap.vip.badge}
              </span>
              <div className="my-5 text-center">
                <div className="mx-auto flex h-12 w-20 items-center justify-center gap-1 rounded-xl bg-black/35 text-2xl">
                  🖥️🎧
                </div>
                <h3 className="font-display mt-3 text-lg font-black text-white">
                  {zonesMap.vip.cardTitle}
                </h3>
                <p className="text-xs font-semibold text-red-100">{zonesMap.vip.startPriceLabel}</p>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-black/55 px-3.5 py-2 text-xs font-bold text-white">
                <span>{zonesMap.vip.ctaLabel}</span>
                <span className="text-red-400">→</span>
              </div>
            </button>

            {/* PC AC */}
            <button
              type="button"
              onClick={() => selectZoneAndScroll('ac')}
              className={`clip-card-tr group relative flex min-h-[260px] flex-col justify-between overflow-hidden border p-6 text-left transition-transform hover:-translate-y-1.5 ${
                zone === 'ac'
                  ? 'border-amber-300 ring-2 ring-amber-400/50'
                  : 'border-amber-400/40'
              } bg-gradient-to-b from-amber-500/90 via-orange-600/85 to-[#1a0d05]/95`}
            >
              <span className="w-fit rounded bg-black/45 px-2.5 py-1 font-display text-[10px] font-bold tracking-widest text-amber-200">
                {zonesMap.ac.badge}
              </span>
              <div className="my-5 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-black/35 text-2xl">
                  🖥️
                </div>
                <h3 className="font-display mt-3 text-lg font-black text-white">
                  {zonesMap.ac.cardTitle}
                </h3>
                <p className="text-xs font-semibold text-amber-100">{zonesMap.ac.startPriceLabel}</p>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-black/55 px-3.5 py-2 text-xs font-bold text-white">
                <span>{zonesMap.ac.ctaLabel}</span>
                <span className="text-amber-300">→</span>
              </div>
            </button>

            {/* PC REGULAR */}
            <button
              type="button"
              onClick={() => selectZoneAndScroll('regular')}
              className={`clip-card-tr group relative flex min-h-[260px] flex-col justify-between overflow-hidden border p-6 text-left transition-transform hover:-translate-y-1.5 ${
                zone === 'regular'
                  ? 'border-cyan-300 ring-2 ring-cyan-400/50'
                  : 'border-cyan-400/40'
              } bg-gradient-to-b from-cyan-500/90 via-blue-600/85 to-[#061224]/95`}
            >
              <span className="w-fit rounded bg-black/45 px-2.5 py-1 font-display text-[10px] font-bold tracking-widest text-cyan-200">
                {zonesMap.regular.badge}
              </span>
              <div className="my-5 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-black/35 text-2xl">
                  ⌨️
                </div>
                <h3 className="font-display mt-3 text-lg font-black text-white">
                  {zonesMap.regular.cardTitle}
                </h3>
                <p className="text-xs font-semibold text-cyan-100">
                  {zonesMap.regular.startPriceLabel}
                </p>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-black/55 px-3.5 py-2 text-xs font-bold text-white">
                <span>{zonesMap.regular.ctaLabel}</span>
                <span className="text-cyan-300">→</span>
              </div>
            </button>

            {/* PS3 & PS4 */}
            <button
              type="button"
              onClick={() => selectZoneAndScroll('ps')}
              className={`clip-card-tr group relative flex min-h-[260px] flex-col justify-between overflow-hidden border p-6 text-left transition-transform hover:-translate-y-1.5 ${
                zone === 'ps'
                  ? 'border-violet-300 ring-2 ring-violet-400/50'
                  : 'border-violet-400/40'
              } bg-gradient-to-b from-violet-500/90 via-indigo-700/85 to-[#110824]/95`}
            >
              <span className="w-fit rounded bg-black/45 px-2.5 py-1 font-display text-[10px] font-bold tracking-widest text-violet-200">
                {zonesMap.ps.badge}
              </span>
              <div className="my-5 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-black/35 text-2xl">
                  🎮
                </div>
                <h3 className="font-display mt-3 text-lg font-black text-white">
                  {zonesMap.ps.cardTitle}
                </h3>
                <p className="text-xs font-semibold text-violet-100">{zonesMap.ps.startPriceLabel}</p>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-black/55 px-3.5 py-2 text-xs font-bold text-white">
                <span>{zonesMap.ps.ctaLabel}</span>
                <span className="text-violet-300">→</span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* =======================================================
          SECTION 3: DAFTAR TARIF (Background Foto 6: bg-tarif.jpg)
         ======================================================= */}
          <section id="tarif" className="relative isolate scroll-mt-16 border-t border-cyan-400/15 py-20 sm:py-24">
          <SectionBackdrop imageSrc="/images/bg-tarif.jpg" photoOpacity="opacity-35" />

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-3xl border border-cyan-400/25 bg-[#07101f]/80 p-6 backdrop-blur-xl sm:p-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-display text-xs font-bold tracking-[0.22em] text-[#00e5ff]">
                  {activeZone.eyebrow}
                </p>
                <h2 className="font-display mt-1.5 text-2xl font-black text-white sm:text-3xl">
                  {activeZone.title}
                </h2>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-slate-300 sm:text-sm">
                {activeZone.subtitle}
              </p>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {activeZone.tariffs.map((t) => (
                <div
                  key={t.label}
                  className={`rounded-2xl border p-5 transition-all ${
                    t.badge
                      ? 'border-[#00e5ff] bg-[#00e5ff]/10 shadow-[0_0_24px_rgba(0,229,255,0.16)]'
                      : 'border-white/10 bg-[#0b1322]/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-300">{t.label}</span>
                    {t.badge && (
                      <span className="rounded bg-[#00e5ff] px-2 py-0.5 font-display text-[10px] font-black text-[#040812]">
                        {t.badge}
                      </span>
                    )}
                  </div>
                  <p className="font-display mt-3 text-2xl font-black text-[#00e5ff]">{t.price}</p>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleRequestGame}
              className="mt-7 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 md:flex-row md:items-center"
            >
              <div>
                <p className="text-sm font-bold text-white">Game favorit belum terpasang?</p>
                <p className="text-xs text-slate-400">
                  Tulis judul gamenya untuk kami siapkan sebelum kamu datang.
                </p>
              </div>
              <div className="flex w-full max-w-md gap-2">
                <input
                  className="field text-xs"
                  value={gameReq}
                  onChange={(e) => setGameReq(e.target.value)}
                  placeholder="Contoh: Valorant, GTA V, FC 25..."
                />
                <button
                  type="submit"
                  className="btn clip-tactical shrink-0 !rounded-none !px-4 font-display text-xs tracking-wider"
                >
                  REQUEST WA
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* =======================================================
          SECTION 4: JASA SERVICE & RAKIT PC (Background Foto 8: bg-service.jpg)
         ======================================================= */}
      <section className="relative isolate border-t border-cyan-400/15 py-20 sm:py-24">
        <SectionBackdrop imageSrc="/images/bg-service.jpg" photoOpacity="opacity-35" />

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <p className="font-display text-xs font-bold tracking-[0.25em] text-[#00e5ff]">
              BENGKEL RESMI
            </p>
            <h2 className="font-display mt-2 text-3xl font-black tracking-wide text-white sm:text-4xl">
              JASA SERVICE &amp; RAKIT PC
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300">
              Transparan dari diagnosa sampai selesai. Pantau progres tiket servis dan rincian biaya
              secara online.
            </p>
          </div>

          <div className="mt-12 grid items-center gap-6 md:grid-cols-3">
          {services.map((srv, idx) => {
  const isCenter = idx === 1;
  const imgUrl = srv.image?.url || srv.imageUrl;

  return (
    <div
      key={srv.id ?? srv._id ?? srv.name}
      className={`flex flex-col justify-between rounded-2xl border p-6 backdrop-blur-xl transition-transform hover:-translate-y-1.5 ${
        isCenter
          ? 'min-h-[360px] border-[#00e5ff] bg-[#071526]/88 shadow-[0_0_35px_rgba(0,229,255,0.2)]'
          : 'min-h-[310px] border-cyan-400/20 bg-[#07101f]/80'
      }`}
    >
      <div>
        {isCenter && (
          <span className="mb-3 inline-block rounded-full border border-[#00e5ff]/50 bg-[#00e5ff]/15 px-3 py-1 font-display text-[10px] font-bold tracking-widest text-[#00e5ff]">
            PALING POPULER
          </span>
        )}
        <p className="font-display text-[10px] font-bold tracking-widest text-slate-400">
          {srv.code || `SRV-0${idx + 1}`} · ESTIMASI{' '}
          {srv.estimatedDuration || (srv.estimatedDays ? `${srv.estimatedDays} Hari` : '1 Hari')}
        </p>
        <h3 className="font-display mt-2 text-lg font-black text-white">{srv.name}</h3>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
          {srv.description || 'Penanganan teknisi berpengalaman dengan garansi pengerjaan.'}
        </p>
      </div>

      {/* Tampilkan foto jika ada, fallback ke tombol play jika belum upload foto */}
      <div className="my-5">
        {imgUrl ? (
          <Link href="/services" className="block overflow-hidden rounded-xl border border-cyan-400/25">
            <img
              src={imgUrl}
              alt={srv.name}
              className="aspect-video w-full object-cover transition-transform duration-300 hover:scale-105"
            />
          </Link>
        ) : (
          <div className="flex justify-center">
            <Link
              href="/services"
              aria-label={`Booking ${srv.name}`}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-[#00e5ff]/50 bg-[#00e5ff]/15 text-[#00e5ff] shadow-[0_0_20px_rgba(0,229,255,0.25)] transition hover:scale-110 hover:bg-[#00e5ff] hover:text-[#040812]"
            >
              ▶
            </Link>
          </div>
        )}
      </div>

      <div className="flex items-end justify-between border-t border-white/10 pt-4">
        <div>
          <p className="text-[11px] text-slate-400">Mulai dari</p>
          <p className="font-display text-lg font-black text-[#00e5ff]">
            {rupiah(srv.basePrice ?? 50000)}
          </p>
        </div>
        <Link
          href="/services"
          className="font-display text-xs font-bold text-[#00e5ff] hover:underline"
        >
          Booking →
        </Link>
      </div>
    </div>
  );
})}
          </div>
        </div>
      </section>

{/* =======================================================
    SECTION 4B: HIGHLIGHT PENGUMUMAN & BANNER SEKUNDER
   ======================================================= */}
{(announcements.length > 0 || secondaryBanners.length > 0) && (
  <section id="pengumuman" className="relative isolate border-t border-cyan-400/15 py-16 sm:py-20">
    <div className="bg-tactical-grid pointer-events-none absolute inset-0 -z-10 opacity-35" />
    <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6">
      {/* Highlight Informasi (Teks) */}
      {announcements.length > 0 && (
        <div>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-xs font-bold tracking-[0.25em] text-[#00e5ff]">
                INFO TERKINI
              </p>
              <h2 className="font-display mt-1 text-2xl font-black text-white sm:text-3xl">
                HIGHLIGHT INFORMASI
              </h2>
            </div>
            <Link
              href="/pengumuman"
              className="font-display shrink-0 text-xs font-bold text-[#00e5ff] hover:underline"
            >
              Semua info →
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {announcements.slice(0, 4).map((item) => (
              <div
                key={item.id ?? item._id ?? item.title}
                className="rounded-2xl border border-cyan-400/25 bg-[#071526]/85 p-5 backdrop-blur-xl"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {item.badge && (
                    <span className="rounded bg-[#00e5ff] px-2 py-0.5 font-display text-[10px] font-black text-[#040812]">
                      {item.badge}
                    </span>
                  )}
                  {item.endDate && (
                    <span className="text-[11px] font-semibold text-amber-300">{item.endDate}</span>
                  )}
                </div>
                <h3 className="font-display mt-2 text-base font-black text-white">{item.title}</h3>
                {item.subtitle && (
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{item.subtitle}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Banner Sekunder (Promosi / Lomba / Event) */}
      {secondaryBanners.length > 0 && (
        <div>
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-black text-white sm:text-3xl">
              PROMO &amp; EVENT
            </h2>
            <Link
              href="/pengumuman"
              className="font-display shrink-0 text-xs font-bold text-[#00e5ff] hover:underline"
            >
              Lihat semua →
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {secondaryBanners.slice(0, 3).map((item) => {
              const img = item.image?.url || item.imageUrl || '';
              const link = item.linkUrl?.trim() || '';
              const cardContent = (
                <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#07101f]/90 transition-transform hover:-translate-y-1">
                  <img
                    src={img}
                    alt={item.title || 'Promo SQUID.NET'}
                    className="aspect-[4/5] w-full bg-[#040812] object-contain"
                  />
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      {item.badge && (
                        <span className="inline-block rounded bg-[#00e5ff]/20 px-2 py-0.5 font-display text-[10px] font-bold text-[#00e5ff]">
                          {item.badge}
                        </span>
                      )}
                      <h3 className="font-display mt-2 text-base font-black text-white">
                        {item.title}
                      </h3>
                      {item.subtitle && (
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                    {item.endDate && (
                      <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] font-semibold text-amber-300">
                        Berlaku / Tutup: {item.endDate}
                      </p>
                    )}
                  </div>
                </div>
              );

              return link ? (
                <a
                  key={item.id ?? item._id ?? item.title}
                  href={link}
                  target={link.startsWith('http') ? '_blank' : undefined}
                  rel={link.startsWith('http') ? 'noreferrer' : undefined}
                  className="block"
                >
                  {cardContent}
                </a>
              ) : (
                <div key={item.id ?? item._id ?? item.title}>{cardContent}</div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  </section>
)}

      {/* =======================================================
    SECTION 5: LOKASI, PETA PRESISI & TOKO CTA
   ======================================================= */}
<section id="lokasi" className="relative isolate border-t border-cyan-400/15 py-16">
  <div className="bg-tactical-grid pointer-events-none absolute inset-0 -z-10 opacity-40" />
  <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
    {/* Kartu Info & CTA */}
    <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-cyan-400/25 bg-[#0b1322]/85 p-8 backdrop-blur-xl md:flex-row md:items-center">
      <div>
        <p className="font-display text-xs font-bold tracking-[0.25em] text-[#00e5ff]">
          KUNJUNGI MARKAS KAMI
        </p>
        <h2 className="font-display mt-2 text-2xl font-black text-white">
          SQUID.NET · TELUKBETUNG SELATAN
        </h2>
        <p className="mt-2 text-sm text-slate-300">
          Jl. Laksamana Malahayati No. 16, Pesawahan, Telukbetung Selatan, Bandar Lampung · Buka Setiap Hari
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href="/shop" className="btn clip-tactical !rounded-none font-display text-xs">
          BELANJA KOMPONEN
        </Link>
        <a
          href={`https://wa.me/${waNumber}`}
          target="_blank"
          rel="noreferrer"
          className="ghost clip-tactical !rounded-none font-display text-xs text-[#00e5ff]"
        >
          CHAT WHATSAPP
        </a>
        {gmapsUrl && (
          <a
            href={gmapsUrl}
            target="_blank"
            rel="noreferrer"
            className="ghost clip-tactical !rounded-none !border-emerald-400/40 font-display text-xs text-emerald-300"
          >
            📍 BUKA RUTE GMAPS
          </a>
        )}
      </div>
    </div>

    {/* Peta Interaktif Google Maps Presisi + Bar Keluhan & Saran */}
{gmapsEmbedUrl && (
  <div className="overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#050a14] shadow-[0_0_35px_rgba(0,229,255,0.12)]">
    <div className="flex items-center justify-between border-b border-cyan-400/15 bg-[#0b1322]/90 px-5 py-3">
      <span className="font-display text-[11px] font-bold tracking-[0.2em] text-[#00e5ff]">
        ● LIVE MAP · PIN PRESISI LOKASI
      </span>
      {gmapsUrl && (
        <a
          href={gmapsUrl}
          target="_blank"
          rel="noreferrer"
          className="font-display text-[11px] font-bold text-slate-300 hover:text-[#00e5ff]"
        >
          Petunjuk Arah →
        </a>
      )}
    </div>

    <div className="relative h-[320px] w-full sm:h-[380px]">
      <iframe
        title="Lokasi SQUID.NET Telukbetung Selatan"
        src={gmapsEmbedUrl}
        className="h-full w-full border-0 opacity-90 brightness-90 contrast-110 grayscale-[35%] invert-[92%] hue-rotate-180 transition-opacity hover:opacity-100"
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>

    {/* Bar Keluhan & Saran */}
    <div className="flex flex-wrap items-center justify-center gap-3 border-t border-cyan-400/15 bg-[#0b1322]/90 px-5 py-3.5 text-center sm:gap-4">
      <div className="flex items-center gap-2 text-xs text-slate-300 sm:text-sm">
        <span aria-hidden="true" className="text-slate-400">
          📝
        </span>
        <span>Punya keluhan / saran? berikan disini</span>
      </div>
      <Link
        href="/keluhan"
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#00e5ff] px-4 py-2 font-display text-xs font-black tracking-wider text-[#040812] shadow-[0_0_20px_rgba(0,229,255,0.35)] transition hover:bg-[#33ebff]"
      >
        KIRIM SARAN <span aria-hidden="true">→</span>
      </Link>
    </div>
  </div>
)}
  </div>
</section>
    </main>
  );
}