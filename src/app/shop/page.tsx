'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { SectionBackdrop } from '@/components/SectionBackdrop';
import { api, rupiah } from '@/lib/api';
import {
  getDiscountPercent,
  isPromoActive,
  normalizeProduct,
  type Product,
  type RawProduct,
} from '@/lib/product';

const CART_KEY = 'squidnet_cart';

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('SEMUA');
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]') as { qty: number }[];
      setCartCount(saved.reduce((acc, item) => acc + (item.qty || 0), 0));
    } catch {
      setCartCount(0);
    }

    void (async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api<
          RawProduct[] | { items?: RawProduct[]; products?: RawProduct[]; data?: RawProduct[] }
        >('/api/products');
        const rawList = Array.isArray(res.data)
          ? res.data
          : res.data?.items || res.data?.products || res.data?.data || [];
        setProducts(rawList.map(normalizeProduct));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat katalog produk.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category.toUpperCase());
    });
    return ['SEMUA', ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = category === 'SEMUA' || p.category.toUpperCase() === category;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, search, category]);

  return (
    <main className="relative left-1/2 min-h-screen w-screen -translate-x-1/2 overflow-x-hidden pb-20">
      {/* Header Banner */}
      <section className="relative isolate border-b border-cyan-400/15 py-14 sm:py-16">
        <SectionBackdrop imageSrc="/images/bg-service.jpg" photoOpacity="opacity-35" />

        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-end">
          <div>
            <p className="font-display text-xs font-bold tracking-[0.25em] text-[#00e5ff]">
              HARDWARE &amp; PERIPHERAL RESMI
            </p>
            <h1 className="font-display mt-2 text-3xl font-black uppercase tracking-wide text-white sm:text-4xl">
              TOKO <span className="text-[#00e5ff]">KOMPONEN</span>
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-300">
              Sparepart PC, SSD NVMe, RAM, hingga gear gaming bergaransi resmi. Klik produk untuk
              melihat detail spesifikasi &amp; tingkat kelayakan.
            </p>
          </div>

          <Link
            href="/cart"
            className="btn clip-tactical w-fit shrink-0 !rounded-none !px-5 !py-3 font-display text-xs tracking-wider"
          >
            🛒 KERANJANG ({cartCount})
          </Link>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <div className="flex flex-col gap-4 rounded-2xl border border-cyan-400/20 bg-[#0b1322]/85 p-4 backdrop-blur-xl md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`clip-tactical font-display px-3.5 py-2 text-[11px] font-bold tracking-wider transition-all ${
                  category === cat
                    ? 'bg-[#00e5ff] text-[#040812] shadow-[0_0_16px_rgba(0,229,255,0.35)]'
                    : 'border border-cyan-400/20 bg-[#050a14]/70 text-slate-300 hover:border-cyan-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari SSD, RAM, VGA, mouse..."
            className="field md:max-w-xs"
          />
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/35 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card h-80 animate-pulse bg-cyan-500/5" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card mt-8 py-14 text-center">
            <p className="font-display text-base font-bold text-white">Produk tidak ditemukan</p>
            <p className="mt-1 text-xs text-slate-400">
              Coba ganti kata kunci pencarian atau pilih kategori lain.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((p) => {
              const outOfStock = p.stock <= 0;
              const promo = isPromoActive(p);
              const disc = getDiscountPercent(p);

              return (
                <article
                  key={p.id}
                  className="clip-card-tr group flex flex-col justify-between overflow-hidden border border-cyan-400/20 bg-[#0b1322]/90 transition-all hover:-translate-y-1 hover:border-[#00e5ff]/60 hover:shadow-[0_0_28px_rgba(0,229,255,0.14)]"
                >
                  <div>
                    {/* Thumbnail */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-cyan-400/15 bg-[#050a14]">
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="bg-tactical-grid flex h-full w-full items-center justify-center text-3xl text-cyan-400/40">
                          📦
                        </div>
                      )}

                      <span
                        className={`absolute left-3 top-3 rounded px-2 py-0.5 font-display text-[10px] font-bold tracking-wider ${
                          outOfStock
                            ? 'bg-red-600/90 text-white'
                            : 'border border-cyan-400/35 bg-[#050a14]/85 text-[#00e5ff]'
                        }`}
                      >
                        {outOfStock ? 'STOK HABIS' : `STOK: ${p.stock}`}
                      </span>

                      {promo && (
                        <span className="absolute right-3 top-3 rounded bg-gradient-to-r from-rose-500 to-amber-500 px-2 py-0.5 font-display text-[10px] font-black tracking-wider text-white shadow-lg">
                          PROMO -{disc}%
                        </span>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="p-4">
                      <p className="font-display text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        {p.category} {p.brand ? `· ${p.brand}` : ''}
                      </p>
                      <h2 className="mt-1.5 line-clamp-2 text-sm font-bold text-white">
                        {p.name}
                      </h2>
                      <p className="mt-1.5 inline-block rounded border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        Kondisi: {p.condition}
                      </p>
                    </div>
                  </div>

                  {/* Price & CTA */}
                  <div className="border-t border-white/10 p-4">
                    {promo && p.promoPrice ? (
                      <div>
                        <p className="text-xs font-semibold text-slate-400 line-through">
                          {rupiah(p.price)}
                        </p>
                        <div className="flex items-center gap-2">
                          <p className="font-display text-lg font-black text-rose-400">
                            {rupiah(p.promoPrice)}
                          </p>
                          <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-display text-[9px] font-bold text-rose-300">
                            HARGA PROMO
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="font-display text-lg font-black text-[#00e5ff]">
                        {rupiah(p.price)}
                      </p>
                    )}

                    <Link
                      href={`/shop/${encodeURIComponent(p.id)}`}
                      className="btn clip-tactical mt-3 w-full !rounded-none !py-2.5 font-display text-[11px] tracking-wider"
                    >
                      LIHAT DESKRIPSI PRODUK
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}