'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { useAuth } from '@/lib/auth';
import {
  IconBox,
  IconClose,
  IconDashboard,
  IconExternal,
  IconImage,
  IconLayers,
  IconLogout,
  IconMenu,
  IconMoon,
  IconReceipt,
  IconSun,
  IconUsers,
  IconWrench,
} from '@/components/Icons';

const MENU = [
  { href: '/admin', label: 'Dashboard', roles: ['ADMIN'], icon: IconDashboard },
  { href: '/admin/products', label: 'Produk', roles: ['ADMIN'], icon: IconBox },
  { href: '/admin/services', label: 'Layanan Servis', roles: ['ADMIN'], icon: IconWrench },
  { href: '/admin/banners', label: 'Banner Depan', roles: ['ADMIN'], icon: IconImage },
  { href: '/admin/orders', label: 'Pesanan (Order)', roles: ['ADMIN', 'STAFF_GUDANG'], icon: IconReceipt },
  { href: '/admin/tickets', label: 'Tiket Servis', roles: ['ADMIN', 'TEKNISI'], icon: IconWrench },
  { href: '/admin/stock', label: 'Stok & RMA', roles: ['ADMIN', 'STAFF_GUDANG'], icon: IconLayers },
  { href: '/admin/users', label: 'Pengguna', roles: ['ADMIN'], icon: IconUsers },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const path = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [path]);

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(path)}`);
    }
  }, [loading, user, path, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="card w-full max-w-sm space-y-3 py-8 text-center">
          <div className="skeleton mx-auto h-8 w-8 rounded-full" />
          <p className="text-sm font-semibold text-muted">Memuat Panel Operasional…</p>
        </div>
      </div>
    );
  }

  const allowed = MENU.filter((m) => m.roles.includes(user.role));
  const canView = allowed.some((m) => m.href === path);

  const SidebarBody = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center justify-between px-2 pt-1">
          <Link href={allowed[0]?.href ?? '/'} className="flex items-center gap-2.5 text-base font-black tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-xs font-black text-white dark:text-[#09101d]">
              SQ
            </span>
            <div>
              <p className="leading-none">
                SQUID<span className="text-brand">.NET</span>
              </p>
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-muted">
                Panel Kerja
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-lg p-1.5 text-muted hover:bg-bg lg:hidden"
            aria-label="Tutup menu"
          >
            <IconClose className="size-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          {allowed.map((item) => {
            const Icon = item.icon;
            const active = path === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-brand text-white shadow-md dark:text-[#09101d]'
                    : 'text-muted hover:bg-bg hover:text-ink'
                }`}
              >
                <Icon className="size-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer / User Card */}
      <div className="space-y-2 border-t border-line pt-4">
        <div className="rounded-2xl bg-bg p-3">
          <p className="truncate text-sm font-bold">{user.name}</p>
          <span className="badge mt-1 bg-brand/15 text-brand">{user.role}</span>
        </div>

        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-muted transition hover:bg-bg hover:text-ink"
        >
          <IconExternal className="size-4" />
          Lihat Web Publik
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            className="ghost flex-1 py-2 text-xs"
          >
            <span className="dark:hidden flex items-center gap-1.5"><IconMoon /> Gelap</span>
            <span className="hidden dark:flex items-center gap-1.5"><IconSun /> Terang</span>
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="ghost py-2 text-xs text-red-500 hover:border-red-500/50"
            title="Logout"
          >
            <IconLogout />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-bg">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-line bg-surface lg:block">
        {SidebarBody}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="animate-fade fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="animate-slide-right h-full w-72 max-w-[85vw] border-r border-line bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {SidebarBody}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface/90 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-bg"
            aria-label="Buka sidebar"
          >
            <IconMenu />
          </button>
          <span className="text-sm font-black">
            SQUID<span className="text-brand">.NET</span> Admin
          </span>
          <button
            type="button"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-bg"
            aria-label="Ganti tema"
          >
            <span className="dark:hidden"><IconMoon /></span>
            <span className="hidden dark:inline"><IconSun /></span>
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
          {canView ? (
            children
          ) : (
            <div className="card mx-auto max-w-md space-y-4 py-10 text-center">
              <p className="text-lg font-black">Akses Dibatasi</p>
              <p className="text-sm text-muted">
                Akun dengan role <b>{user.role}</b> tidak memiliki izin membuka halaman ini.
              </p>
              <div className="flex flex-wrap justify-center gap-2.5">
                {allowed[0] ? (
                  <Link className="btn" href={allowed[0].href}>Ke Halaman Kerja</Link>
                ) : (
                  <Link className="btn" href="/">Kembali ke Beranda</Link>
                )}
                <Link className="ghost" href={`/login?next=${encodeURIComponent(path)}`}>Ganti Akun</Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
