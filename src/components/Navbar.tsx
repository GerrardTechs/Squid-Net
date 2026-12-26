'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';

const NAV_LINKS = [
  { href: '/#arena', label: 'WARNET & PS' },
  { href: '/services', label: 'JASA SERVICE' },
  { href: '/shop', label: 'TOKO KOMPONEN' },
  { href: '/#lokasi', label: 'LOKASI' },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  // Sembunyikan navbar publik saat berada di Panel Admin
  if (pathname?.startsWith('/admin')) return null;

  const isStaff = user && ['ADMIN', 'TECHNICIAN', 'WAREHOUSE_STAFF'].includes(user.role);

  return (
    <header className="sticky top-0 z-40 border-b border-cyan-400/15 bg-[#050a14]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand Logo */}
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <img
            src="/images/logo-tactical.png"
            alt="SQUID.NET Logo"
            className="h-10 w-10 shrink-0 object-contain drop-shadow-[0_0_12px_rgba(0,229,255,0.45)] transition-transform group-hover:scale-105"
          />
          <span className="font-display whitespace-nowrap text-lg font-black tracking-wider text-white">
            SQUID<span className="text-[#00e5ff]">.NET</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-5 lg:flex xl:gap-7">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap text-xs font-bold tracking-widest transition-colors ${
                  active ? 'text-[#00e5ff]' : 'text-slate-300 hover:text-[#00e5ff]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <Link
            href="/cart"
            className="ghost whitespace-nowrap !px-3 !py-2 text-xs"
            aria-label="Keranjang Belanja"
          >
            🛒 Keranjang
          </Link>

          {user ? (
            <>
              <Link
                href={isStaff ? '/admin' : '/orders'}
                className="ghost whitespace-nowrap !px-3.5 !py-2 text-xs text-[#00e5ff]"
              >
                {isStaff ? 'Panel Admin' : user.name?.split(' ')[0] || 'Akun'}
              </Link>
              <button
                onClick={() => void logout()}
                className="ghost whitespace-nowrap !px-3 !py-2 text-xs text-slate-400"
              >
                Keluar
              </button>
            </>
          ) : (
            <Link href="/login" className="ghost whitespace-nowrap !px-3.5 !py-2 text-xs">
              Masuk
            </Link>
          )}

          <Link
            href="/services"
            className="btn clip-tactical whitespace-nowrap !rounded-none !px-4 !py-2 font-display text-xs tracking-wider"
          >
            ▶ BOOKING
          </Link>
        </div>

        {/* Mobile & Split-Screen Menu Button */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="ghost shrink-0 !p-2 lg:hidden"
          aria-label="Toggle Menu"
        >
          {open ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile & Split-Screen Drawer */}
      {open && (
        <div className="border-t border-cyan-400/15 bg-[#050a14]/95 px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="text-xs font-bold tracking-widest text-slate-200 hover:text-[#00e5ff]"
              >
                {item.label}
              </Link>
            ))}

            <div className="mt-2 flex flex-wrap gap-2 border-t border-white/10 pt-3">
              <Link href="/cart" onClick={() => setOpen(false)} className="ghost flex-1 text-xs">
                🛒 Keranjang
              </Link>
              {user ? (
                <>
                  <Link
                    href={isStaff ? '/admin' : '/orders'}
                    onClick={() => setOpen(false)}
                    className="btn flex-1 text-xs"
                  >
                    {isStaff ? 'Panel Admin' : 'Pesanan Saya'}
                  </Link>
                  <button
                    onClick={() => {
                      setOpen(false);
                      void logout();
                    }}
                    className="ghost text-xs text-slate-400"
                  >
                    Keluar
                  </button>
                </>
              ) : (
                <Link href="/login" onClick={() => setOpen(false)} className="btn flex-1 text-xs">
                  Masuk / Daftar
                </Link>
              )}
            </div>

            <Link
              href="/services"
              onClick={() => setOpen(false)}
              className="btn clip-tactical w-full !rounded-none !py-2.5 font-display text-xs tracking-wider"
            >
              ▶ BOOKING SERVICE
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}