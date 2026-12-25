import Link from 'next/link';
import { WA } from '@/data/warnet';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="space-y-3 md:col-span-2">
          <Link href="/" className="inline-flex items-center gap-2 text-lg font-black tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand text-xs font-black text-white dark:text-[#09101d]">
              SQ
            </span>
            <span>
              SQUID<span className="text-brand">.NET</span>
            </span>
          </Link>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Warnet gaming PC Regular &amp; VIP, rental PS3/PS4, jasa service PC/laptop bergaransi, serta toko komponen komputer di Telukbetung Selatan, Bandar Lampung.
          </p>
          <p className="text-xs font-semibold text-muted">
            Jl. Laksamana Malahayati No. 16, Pesawahan, Bandar Lampung 35224
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <p className="font-bold">Layanan</p>
          <div className="flex flex-col gap-2 text-muted">
            <Link href="/#warnet" className="transition hover:text-brand">Warnet &amp; Rental PS</Link>
            <Link href="/services" className="transition hover:text-brand">Jasa Service PC &amp; Laptop</Link>
            <Link href="/shop" className="transition hover:text-brand">Toko Komponen</Link>
            <Link href="/my-services" className="transition hover:text-brand">Lacak Tiket Servis</Link>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <p className="font-bold">Hubungi Kami</p>
          <div className="flex flex-col gap-2 text-muted">
            <a href={WA} target="_blank" rel="noreferrer" className="transition hover:text-brand">
              WhatsApp: 0819-2996-7726
            </a>
            <a
              href="https://maps.google.com/?q=Jl.+Laksamana+Malahayati+No.16+Bandar+Lampung"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-brand"
            >
              Google Maps (★ 4.3 · 117+ ulasan)
            </a>
            <Link href="/orders" className="transition hover:text-brand">Pesanan Saya</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-line py-4 text-center text-xs text-muted">
        © {new Date().getFullYear()} SQUID.NET Bandar Lampung. All rights reserved.
      </div>
    </footer>
  );
}
