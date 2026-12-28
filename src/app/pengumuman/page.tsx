'use client';
import { useEffect, useState } from 'react';
import { SectionBackdrop } from '@/components/SectionBackdrop';
import { api } from '@/lib/api';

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

export default function PengumumanPage() {
  const [announcements, setAnnouncements] = useState<Banner[]>([]);
  const [secondaryBanners, setSecondaryBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const res = await api<Banner[]>('/api/banners');
        if (res.success && Array.isArray(res.data)) {
          const active = res.data.filter((x) => x.isActive !== false);
          setAnnouncements(active.filter((x) => x.placement === 'ANNOUNCEMENT'));
          setSecondaryBanners(
            active.filter((x) => x.placement === 'SECONDARY' && (x.image?.url || x.imageUrl))
          );
        }
      } catch {
        setAnnouncements([]);
        setSecondaryBanners([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <main className="relative left-1/2 min-h-screen w-screen -translate-x-1/2 overflow-x-hidden pb-20">
      <section className="relative isolate border-b border-cyan-400/15 py-14 sm:py-16">
        <SectionBackdrop imageSrc="/images/bg-hero.jpg" photoOpacity="opacity-30" />
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="font-display text-xs font-bold tracking-[0.25em] text-[#00e5ff]">
            INFO &amp; PROMOSI SQUID.NET
          </p>
          <h1 className="font-display mt-2 text-3xl font-black uppercase tracking-wide text-white sm:text-4xl">
            PENGUMUMAN <span className="text-[#00e5ff]">&amp; EVENT</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Update jadwal operasional, pengumuman libur, promo paket, dan turnamen terbaru di SQUID.NET.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-12 px-4 pt-10 sm:px-6">
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2].map((i) => (
              <div key={i} className="card h-32 animate-pulse bg-cyan-500/5" />
            ))}
          </div>
        ) : announcements.length === 0 && secondaryBanners.length === 0 ? (
          <div className="card py-12 text-center text-sm text-slate-400">
            Belum ada pengumuman atau promo aktif saat ini.
          </div>
        ) : (
          <>
            {announcements.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-black text-white">HIGHLIGHT INFORMASI</h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {announcements.map((item) => (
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
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{item.subtitle}</p>
                      )}
                      {item.linkUrl?.trim() && (
                        <a
                          href={item.linkUrl.trim()}
                          target={item.linkUrl.trim().startsWith('http') ? '_blank' : undefined}
                          rel={item.linkUrl.trim().startsWith('http') ? 'noreferrer' : undefined}
                          className="font-display mt-3 inline-block text-xs font-bold text-[#00e5ff] hover:underline"
                        >
                          Selengkapnya →
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {secondaryBanners.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-black text-white">PROMO &amp; LOMBA</h2>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {secondaryBanners.map((item) => {
                    const img = item.image?.url || item.imageUrl || '';
                    const link = item.linkUrl?.trim() || '';
                    const card = (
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
                        {card}
                      </a>
                    ) : (
                      <div key={item.id ?? item._id ?? item.title}>{card}</div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}