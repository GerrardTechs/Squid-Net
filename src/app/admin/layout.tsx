'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/lib/auth';

const MENU = [
  { href: '/admin', label: 'Dashboard', icon: '⊞', roles: ['ADMIN'] },
  { href: '/admin/products', label: 'Produk', icon: '📦', roles: ['ADMIN', 'WAREHOUSE_STAFF'] },
  { href: '/admin/arenas', label: 'Tarif Arena', icon: '🎮', roles: ['ADMIN'] },
  { href: '/admin/services', label: 'Layanan Servis', icon: '🛠️', roles: ['ADMIN'] },
  { href: '/admin/banners', label: 'Banner Depan', icon: '🖼️', roles: ['ADMIN'] },
  { href: '/admin/orders', label: 'Pesanan (Order)', icon: '🧾', roles: ['ADMIN', 'WAREHOUSE_STAFF'] },
  { href: '/admin/tickets', label: 'Tiket Servis', icon: '🎫', roles: ['ADMIN', 'TECHNICIAN'] },
  { href: '/admin/stock', label: 'Stok & RMA', icon: '📊', roles: ['ADMIN', 'WAREHOUSE_STAFF'] },
  { href: '/admin/users', label: 'Pengguna', icon: '👥', roles: ['ADMIN'] },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname || '/admin')}`);
      return;
    }
    if (!['ADMIN', 'TECHNICIAN', 'WAREHOUSE_STAFF'].includes(user.role)) {
      router.replace('/');
    }
  }, [loading, user, pathname, router]);

  if (loading || !user) {
    return (
      <div className="admin-theme flex min-h-screen items-center justify-center bg-[#0b0816] text-sm text-slate-400">
        Memuat Panel Kerja SQUID.NET…
      </div>
    );
  }

  const allowedMenu = MENU.filter((m) => m.roles.includes(user.role));

  return (
    <div className="admin-theme flex min-h-screen bg-[#0b0816] text-slate-100">
      {/* Sidebar Kiri — Gaya Dark Purple Command Dashboard */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-violet-500/20 bg-[#0f0b1e]/95 p-4 lg:flex">
        <div>
          {/* Brand Logo Cyber-Squid */}
          <Link href="/admin" className="mb-6 flex items-center gap-3 px-2 py-1">
            <img
              src="/images/logo-cyber.png"
              alt="SQUID.NET Admin"
              className="h-11 w-11 object-contain drop-shadow-[0_0_16px_rgba(139,92,246,0.6)]"
            />
            <div>
              <p className="font-display text-base font-black tracking-wider text-white">
                SQUID<span className="text-violet-400">.NET</span>
              </p>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                COMMAND CENTER
              </p>
            </div>
          </Link>

          <nav className="space-y-1.5">
            {allowedMenu.map((item) => {
              const active =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all ${
                    active
                      ? 'border border-violet-400/50 bg-gradient-to-r from-violet-600/35 to-fuchsia-600/20 text-white shadow-[0_0_20px_rgba(139,92,246,0.28)]'
                      : 'text-slate-400 hover:bg-violet-500/10 hover:text-white'
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Profile & Logout */}
        <div className="space-y-3 border-t border-violet-500/20 pt-4">
          <div className="rounded-xl border border-violet-500/20 bg-[#16112b] p-3">
            <p className="truncate text-xs font-extrabold text-white">{user.name || 'Staff SQUID.NET'}</p>
            <span className="mt-1 inline-block rounded-md bg-violet-500/20 px-2 py-0.5 text-[10px] font-black tracking-wider text-violet-300">
              {user.role}
            </span>
          </div>
          <div className="flex gap-2">
            <Link href="/" className="ghost flex-1 !py-2 text-xs">
              Web Publik
            </Link>
            <button
              onClick={() => void logout()}
              className="ghost !px-3 !py-2 text-xs text-red-400 hover:!border-red-500/50"
            >
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="relative flex-1 overflow-x-hidden">
        <div className="bg-tactical-grid pointer-events-none absolute inset-0 opacity-45" />
        <div className="relative mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
