'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { IconChevronLeft, IconChevronRight } from './Icons';

export type BannerItem = {
  _id: string;
  title: string;
  subtitle?: string;
  linkUrl?: string;
  image: { url: string };
};

export function BannerSlider({ banners }: { banners: BannerItem[] }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (banners.length <= 1 || paused) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % banners.length), 5500);
    return () => clearInterval(t);
  }, [banners.length, paused]);

  if (!banners.length) {
    return (
      <div className="animate-slide-up relative overflow-hidden rounded-[2rem] border border-brand/20 bg-gradient-to-br from-[#102568] via-[#1d4ed8] to-[#0891b2] p-7 text-white shadow-2xl sm:p-10 md:p-14">
        <div className="animate-float pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-cyan-300/25 blur-3xl" />
        <div className="animate-float pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-blue-300/20 blur-3xl" />

        <div className="relative max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold backdrop-blur-md">
            <span className="text-amber-300">★ 4.3</span>
            <span>117+ Ulasan Google · Bandar Lampung</span>
          </div>
          <h1 className="text-3xl font-black leading-[1.15] tracking-tight sm:text-4xl md:text-5xl">
            Warnet Gaming, Rental PS &amp; Jasa Service PC Terpercaya di Telukbetung.
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
            Mabar nyaman di PC Regular/VIP/AC dan PS3/PS4, servis laptop &amp; rakit PC dengan pantauan tiket online, hingga belanja komponen komputer bergaransi.
          </p>
          <div className="flex flex-wrap gap-3 pt-2 text-sm font-bold">
            <a
              href="#warnet"
              className="rounded-xl bg-white px-5 py-3 text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              Lihat Tarif Warnet
            </a>
            <Link
              href="/services"
              className="rounded-xl border border-white/30 bg-white/15 px-5 py-3 text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/25"
            >
              Booking Service PC
            </Link>
            <Link
              href="/shop"
              className="rounded-xl border border-white/25 bg-slate-950/30 px-5 py-3 text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-slate-950/45"
            >
              Toko Komponen
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const prev = () => setIdx((i) => (i - 1 + banners.length) % banners.length);
  const next = () => setIdx((i) => (i + 1) % banners.length);

  return (
    <div
      className="animate-slide-up group relative overflow-hidden rounded-[2rem] border border-line bg-surface shadow-xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: `translateX(-${idx * 100}%)` }}
      >
        {banners.map((b) => (
          <a
            key={b._id}
            href={b.linkUrl || '#toko'}
            className="relative w-full shrink-0 overflow-hidden"
          >
            <img
              src={b.image.url}
              alt={b.title}
              className="aspect-[16/8] w-full object-cover sm:aspect-[8/3]"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent p-5 text-white sm:p-8">
              <p className="text-lg font-black sm:text-2xl md:text-3xl">{b.title}</p>
              {b.subtitle && (
                <p className="mt-1 max-w-2xl text-xs text-slate-200 sm:text-sm md:text-base">
                  {b.subtitle}
                </p>
              )}
            </div>
          </a>
        ))}
      </div>

      {banners.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Banner sebelumnya"
            className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/50 text-white backdrop-blur-md transition hover:bg-slate-950/80 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <IconChevronLeft />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Banner berikutnya"
            className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/50 text-white backdrop-blur-md transition hover:bg-slate-950/80 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <IconChevronRight />
          </button>

          <div className="absolute bottom-3 right-5 flex gap-1.5">
            {banners.map((b, i) => (
              <button
                key={b._id}
                type="button"
                aria-label={`Banner ${i + 1}`}
                onClick={() => setIdx(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === idx ? 'w-7 bg-white' : 'w-2 bg-white/45 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
