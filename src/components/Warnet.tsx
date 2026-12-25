'use client';
import { useState } from 'react';
import { zones, WA } from '@/data/warnet';
import { rupiah } from '@/lib/api';
import { IconCheck, IconGamepad } from './Icons';

export function Warnet() {
  const [active, setActive] = useState(0);
  const [game, setGame] = useState('');
  const zone = zones[active]!;

  const waHref = game.trim()
    ? `${WA}?text=${encodeURIComponent(`Halo SQUID.NET, saya mau request game: ${game.trim()}`)}`
    : `${WA}?text=${encodeURIComponent('Halo SQUID.NET, saya mau tanya ketersediaan PC/PS hari ini.')}`;

  return (
    <section id="warnet" className="space-y-6 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Pilar #1 · Arena Main</p>
          <h2 className="mt-1 text-2xl font-black sm:text-3xl">Warnet Gaming &amp; Rental Console</h2>
          <p className="mt-1 text-sm text-muted">
            Pilih zona favoritmu—tarif transparan, ruang ber-AC, dan bebas request judul game.
          </p>
        </div>

        {/* Fluid Pill Tabs */}
        <div className="inline-flex rounded-2xl border border-line bg-surface p-1.5 shadow-sm">
          {zones.map((z, i) => {
            const on = i === active;
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => setActive(i)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all duration-300 sm:text-sm ${
                  on
                    ? 'bg-brand text-white shadow-md dark:text-[#09101d]'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {z.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Zone Panel */}
      <div key={zone.id} className="animate-fade space-y-5">
        <div className="card grid gap-6 md:grid-cols-3 md:items-center">
          <div className="space-y-2 md:col-span-2">
            <span className="badge bg-brand/10 text-brand">
              <IconGamepad className="size-3.5" /> {zone.tagline}
            </span>
            <h3 className="text-xl font-black">{zone.label} SQUID.NET</h3>
            <p className="text-sm leading-relaxed text-muted">{zone.desc}</p>
          </div>
          <ul className="grid grid-cols-2 gap-2 text-xs font-semibold sm:text-sm md:grid-cols-1">
            {zone.specs.map((spec) => (
              <li key={spec} className="flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
                  <IconCheck className="size-3" />
                </span>
                <span>{spec}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {zone.prices.map((item) => (
            <div
              key={item.label}
              className={`card card-hover relative flex flex-col justify-between gap-2 ${
                item.popular ? 'border-brand/60 ring-1 ring-brand/20' : ''
              }`}
            >
              {item.popular && (
                <span className="badge absolute right-3 top-3 bg-brand text-white dark:text-[#09101d]">
                  Favorit
                </span>
              )}
              <p className="text-xs font-semibold text-muted sm:text-sm">{item.label}</p>
              <p className="text-xl font-black text-brand sm:text-2xl">{rupiah(item.price)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Request Game Bar */}
      <div className="card flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <p className="text-sm font-bold">Game favoritmu belum terpasang?</p>
          <p className="text-xs text-muted">Kirim judul gamenya langsung ke admin warnet biar kami siapkan.</p>
        </div>
        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          <input
            value={game}
            onChange={(e) => setGame(e.target.value)}
            placeholder="Contoh: Valorant, GTA V, FC 25..."
            className="field"
          />
          <a className="btn shrink-0" target="_blank" rel="noreferrer" href={waHref}>
            Request via WA
          </a>
        </div>
      </div>
    </section>
  );
}
