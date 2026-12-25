import Image from 'next/image';
import Link from 'next/link';
import { BannerSlider, type BannerItem } from '@/components/BannerSlider';
import { IconCpu, IconGamepad, IconWrench } from '@/components/Icons';
import { Reveal } from '@/components/Motion';
import { ServiceCard, type Service } from '@/components/ServiceCard';
import { Warnet } from '@/components/Warnet';
import { WA } from '@/data/warnet';
import { getPublic, rupiah } from '@/lib/api';

export const revalidate = 60;

type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  sellingPrice: number;
  availableStock: number;
  images: { url: string }[];
};

const PILLARS = [
  {
    badge: 'Pilar #1',
    title: 'Warnet & Rental PS3/PS4',
    desc: 'PC Regular & VIP layar lega, bisa request game, koneksi stabil, plus camilan & minuman dingin.',
    href: '#warnet',
    cta: 'Cek Tarif Paket',
    icon: IconGamepad,
  },
  {
    badge: 'Pilar #2',
    title: 'Jasa Service PC & Laptop',
    desc: 'Rakit PC custom, cleaning & repaste, upgrade SSD/RAM, hingga troubleshooting dengan tracking tiket online.',
    href: '/services',
    cta: 'Booking Servis',
    icon: IconWrench,
  },
  {
    badge: 'Toko Resmi',
    title: 'Komponen & Aksesoris',
    desc: 'Sparepart komputer bergaransi, stok real-time dengan pencatatan serial number, dan pembayaran aman Midtrans.',
    href: '/shop',
    cta: 'Belanja Komponen',
    icon: IconCpu,
  },
];

const REVIEWS = [
  {
    name: 'Raka Pratama',
    tag: 'Gamer PC VIP',
    quote: 'Tempatnya dingin dan nyaman buat mabar lama. PC VIP mulus banget, bisa request game juga tanpa ribet.',
  },
  {
    name: 'Dimas Saputra',
    tag: 'Pelanggan Servis',
    quote: 'Laptop sempat panas dan lemot, habis cleaning repaste plus upgrade SSD di sini langsung ngebut lagi. Transparan biayanya.',
  },
  {
    name: 'Andi Kurniawan',
    tag: 'Rental PS4',
    quote: 'Lokasi gampang dicari di Telukbetung, stik PS aman terawat, harga paketnya bersahabat buat nongkrong bareng teman.',
  },
];

export default async function Home() {
  const [banners, services, products] = await Promise.all([
    getPublic<BannerItem[]>('/api/banners'),
    getPublic<Service[]>('/api/services'),
    getPublic<Product[]>('/api/products?limit=4'),
  ]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ComputerRepair',
    name: 'SQUID.NET',
    telephone: '+6281929967726',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Jl. Laksamana Malahayati No. 16, Pesawahan, Telukbetung Selatan',
      addressLocality: 'Bandar Lampung',
      addressRegion: 'Lampung',
      postalCode: '35224',
      addressCountry: 'ID',
    },
    aggregateRating: { '@type': 'AggregateRating', ratingValue: 4.3, reviewCount: 117 },
  };

  return (
    <div className="space-y-16 sm:space-y-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* HERO + 3 PILAR */}
      <section className="space-y-6">
        <BannerSlider banners={banners ?? []} />

        <div className="grid gap-4 md:grid-cols-3">
          {PILLARS.map((item, i) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={i * 90}>
                <Link
                  href={item.href}
                  className="card card-hover group flex h-full flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand/12 text-brand transition-transform duration-300 group-hover:scale-110">
                        <Icon className="size-5" />
                      </span>
                      <span className="badge border border-line bg-bg text-muted">
                        {item.badge}
                      </span>
                    </div>
                    <h2 className="text-lg font-black">{item.title}</h2>
                    <p className="text-sm leading-relaxed text-muted">{item.desc}</p>
                  </div>
                  <span className="text-sm font-extrabold text-brand group-hover:underline">
                    {item.cta} →
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* WARNET & CONSOLE */}
      <Reveal>
        <Warnet />
      </Reveal>

      {/* JASA SERVICE */}
      <Reveal>
        <section id="service" className="space-y-6 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Pilar #2 · Bengkel PC</p>
              <h2 className="mt-1 text-2xl font-black sm:text-3xl">Jasa Service PC &amp; Laptop</h2>
              <p className="mt-1 text-sm text-muted">Transparan dari diagnosa sampai selesai dengan sistem tiket online.</p>
            </div>
            <Link href="/services" className="ghost text-sm">
              Lihat Semua Layanan →
            </Link>
          </div>

          {!services?.length ? (
            <div className="card text-sm text-muted">Daftar layanan belum tersedia saat ini.</div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {services.slice(0, 4).map((s) => (
                <ServiceCard key={s._id} s={s} />
              ))}
            </div>
          )}
        </section>
      </Reveal>

      {/* TOKO KOMPONEN */}
      <Reveal>
        <section id="toko" className="space-y-6 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Stok Real-Time</p>
              <h2 className="mt-1 text-2xl font-black sm:text-3xl">Toko Komponen</h2>
              <p className="mt-1 text-sm text-muted">Komponen pilihan bergaransi resmi dengan verifikasi serial number.</p>
            </div>
            <Link className="ghost text-sm" href="/shop">
              Lihat Semua Komponen →
            </Link>
          </div>

          {!products?.length ? (
            <div className="card text-sm text-muted">Produk belum tersedia saat ini.</div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-4">
              {products.map((p) => (
                <Link
                  key={p.id}
                  href={`/shop/${p.slug}`}
                  className="card card-hover group flex flex-col justify-between gap-3 p-3.5"
                >
                  <div className="space-y-3">
                    <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-surface-2">
                      {p.images[0] ? (
                        <Image
                          src={p.images[0].url}
                          alt={p.name}
                          width={800}
                          height={800}
                          quality={90}
                          sizes="(min-width:768px) 25vw, 50vw"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-muted">Tanpa foto</div>
                      )}
                      <span className="badge absolute left-2 top-2 bg-surface/90 text-ink backdrop-blur-sm">
                        {p.availableStock > 0 ? `Stok ${p.availableStock}` : 'Habis'}
                      </span>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-muted">{p.brand}</p>
                      <h3 className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug sm:text-base">{p.name}</h3>
                    </div>
                  </div>
                  <p className="text-base font-black text-brand">{rupiah(p.sellingPrice)}</p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </Reveal>

      {/* TESTIMONI */}
      <Reveal>
        <section className="space-y-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Reputasi Lokal</p>
            <h2 className="mt-1 text-2xl font-black sm:text-3xl">Dipercaya Gamer Bandar Lampung</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {REVIEWS.map((r) => (
              <div key={r.name} className="card card-hover flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-sm text-amber-400">★★★★★</p>
                  <p className="text-sm leading-relaxed text-muted">&ldquo;{r.quote}&rdquo;</p>
                </div>
                <div className="border-t border-line pt-3">
                  <p className="text-sm font-extrabold">{r.name}</p>
                  <p className="text-xs text-muted">{r.tag}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* LOKASI */}
      <Reveal>
        <section id="lokasi" className="grid gap-6 scroll-mt-24 md:grid-cols-5">
          <div className="card flex flex-col justify-between gap-6 md:col-span-2">
            <div className="space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Kunjungi Langsung</p>
              <h2 className="text-2xl font-black">Lokasi SQUID.NET</h2>
              <p className="text-sm leading-relaxed text-muted">
                Jl. Laksamana Malahayati No. 16, Pesawahan, Kec. Telukbetung Selatan, Kota Bandar Lampung, Lampung 35224
              </p>
              <div className="space-y-1.5 rounded-2xl bg-bg p-4 text-sm">
                <p><b>Rating Google:</b> ★ 4.3 (117+ ulasan)</p>
                <p><b>WhatsApp:</b> 0819-2996-7726</p>
                <p><b>Layanan:</b> Warnet PC, PS3/PS4, Servis &amp; Toko</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a className="btn flex-1" href={WA} target="_blank" rel="noreferrer">
                Chat WhatsApp
              </a>
              <a
                className="ghost"
                href="https://maps.google.com/?q=Jl.+Laksamana+Malahayati+No.16+Bandar+Lampung"
                target="_blank"
                rel="noreferrer"
              >
                Buka Maps
              </a>
            </div>
          </div>
          <div className="overflow-hidden rounded-[1.5rem] border border-line bg-surface md:col-span-3">
            <iframe
              title="Peta SQUID.NET"
              loading="lazy"
              className="h-80 w-full md:h-full"
              src="https://maps.google.com/maps?q=Jl.+Laksamana+Malahayati+No.16+Bandar+Lampung&output=embed"
            />
          </div>
        </section>
      </Reveal>
    </div>
  );
}
