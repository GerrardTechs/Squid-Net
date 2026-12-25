'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import { IconCart, IconClose, IconMenu, IconMoon, IconSun } from './Icons';

const NAV_LINKS = [
  { href: '/#warnet', label: 'Warnet & PS' },
  { href: '/services', label: 'Jasa Service' },
  { href: '/shop', label: 'Toko Komponen' },
  { href: '/#lokasi', label: 'Lokasi' },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  // Penting: Web publik HANYA menampilkan menu akun pelanggan.
  // Akun staf/admin tidak memunculkan tombol/badge admin di halaman publik.
  const isCustomer = user?.role === 'CUSTOMER';

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-surface/85 backdrop-blur-lg transition-colors">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-2.5 text-lg font-black tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-xs font-black text-white shadow-sm transition-transform duration-300 group-hover:rotate-6 dark:text-[#09101d]">
            SQ
          </span>
          <span>
            SQUID<span className="text-brand">.NET</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-7 text-sm font-semibold text-muted md:flex">
          {NAV_LINKS.map((item) => {
            const active = item.href !== '/' && !item.href.startsWith('/#') && pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-1 transition-colors hover:text-brand ${
                  active ? 'text-brand' : ''
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-brand" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            aria-label="Keranjang belanja"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-bg text-ink transition hover:border-brand hover:text-brand"
          >
            <IconCart className="size-4" />
            {count > 0 && (
              <span className="animate-scale absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-black text-white dark:text-[#09101d]">
                {count}
              </span>
            )}
          </Link>

          <button
            type="button"
            aria-label="Ganti tema terang/gelap"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-bg text-ink transition hover:border-brand hover:text-brand"
          >
            <span className="dark:hidden"><IconMoon /></span>
            <span className="hidden dark:inline"><IconSun /></span>
          </button>

          {isCustomer ? (
            <div ref={dropRef} className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                className="flex h-10 items-center gap-2 rounded-xl border border-line bg-bg px-3.5 text-sm font-semibold text-ink transition hover:border-brand"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand/15 text-xs font-black text-brand">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-28 truncate">{user.name}</span>
              </button>

              {accountOpen && (
                <div className="card animate-scale absolute right-0 mt-2 flex w-52 flex-col gap-1 p-2 text-sm shadow-xl">
                  <Link
                    href="/my-services"
                    onClick={() => setAccountOpen(false)}
                    className="rounded-xl px-3 py-2 font-medium transition hover:bg-bg hover:text-brand"
                  >
                    Tiket Servis Saya
                  </Link>
                  <Link
                    href="/orders"
                    onClick={() => setAccountOpen(false)}
                    className="rounded-xl px-3 py-2 font-medium transition hover:bg-bg hover:text-brand"
                  >
                    Pesanan Saya
                  </Link>
                  <hr className="my-1 border-line" />
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      void logout();
                    }}
                    className="rounded-xl px-3 py-2 text-left font-semibold text-red-500 transition hover:bg-red-500/10"
                  >
                    Keluar
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className="btn hidden h-10 px-4 text-sm md:inline-flex">
              Masuk
            </Link>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            aria-label="Buka menu navigasi"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-bg text-ink transition hover:border-brand md:hidden"
          >
            {mobileOpen ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="animate-fade border-t border-line bg-surface px-4 pb-5 pt-3 shadow-xl md:hidden">
          <div className="flex flex-col gap-1 text-sm font-semibold">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-ink transition hover:bg-bg hover:text-brand"
              >
                {item.label}
              </Link>
            ))}
            <hr className="my-2 border-line" />
            {isCustomer ? (
              <>
                <p className="px-3 py-1 text-xs text-muted">Masuk sebagai {user.name}</p>
                <Link href="/my-services" className="rounded-xl px-3 py-2.5 hover:bg-bg">
                  Tiket Servis Saya
                </Link>
                <Link href="/orders" className="rounded-xl px-3 py-2.5 hover:bg-bg">
                  Pesanan Saya
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="mt-1 rounded-xl px-3 py-2.5 text-left text-red-500 hover:bg-red-500/10"
                >
                  Keluar
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link href="/login" className="btn w-full">Masuk</Link>
                <Link href="/register" className="ghost w-full">Daftar</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
