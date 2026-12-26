'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AddToCart } from '@/components/AddToCart';
import { SectionBackdrop } from '@/components/SectionBackdrop';
import { api, rupiah } from '@/lib/api';
import {
  formatShortDate,
  getDiscountPercent,
  isPromoActive,
  normalizeProduct,
  type Product,
  type RawProduct,
} from '@/lib/product';

export default function ProductDetailPage() {
  const params = useParams<{ slug?: string; id?: string }>();
  const slugOrId = decodeURIComponent(params?.slug || params?.id || '');

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slugOrId) {
      setLoading(false);
      setError('Produk tidak ditemukan.');
      return;
    }

    void (async () => {
      setLoading(true);
      setError('');
      try {
        // Ambil detail langsung via GET /api/products/:slug
        const res = await api<RawProduct>(`/api/products/${encodeURIComponent(slugOrId)}`);
        if (res.success && res.data && !Array.isArray(res.data)) {
          setProduct(normalizeProduct(res.data));
          return;
        }
        throw new Error('fallback');
      } catch {
        // Fallback jika URL memakai id atau slug tidak cocok langsung
        try {
          const all = await api<RawProduct[] | { items?: RawProduct[]; products?: RawProduct[] }>(
            '/api/products'
          );
          const list = Array.isArray(all.data)
            ? all.data
            : all.data?.items || all.data?.products || [];
          const found = list
            .map(normalizeProduct)
            .find((p) => p.slug === slugOrId || p.id === slugOrId);
          if (found) setProduct(found);
          else setError('Produk tidak ditemukan.');
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal memuat detail produk.');
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [slugOrId]);

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-16">
        <div className="card h-96 animate-pulse bg-cyan-500/5" />
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-20 text-center">
        <div className="card py-14">
          <p className="font-display text-lg font-black text-white">
            {error || 'Produk tidak ditemukan'}
          </p>
          <Link href="/shop" className="btn clip-tactical mt-6 !rounded-none font-display text-xs">
            ← KEMBALI KE TOKO
          </Link>
        </div>
      </main>
    );
  }

  const promo = isPromoActive(product);
  const disc = getDiscountPercent(product);
  const outOfStock = product.stock <= 0;

  return (
    <main className="relative left-1/2 min-h-screen w-screen -translate-x-1/2 overflow-x-hidden pb-20">
      <section className="relative isolate border-b border-cyan-400/15 py-10">
        <SectionBackdrop imageSrc="/images/bg-service.jpg" photoOpacity="opacity-28" />
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 font-display text-xs font-bold tracking-wider text-cyan-300 hover:text-white"
          >
            ← KEMBALI KE TOKO KOMPONEN
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Kiri: Foto Produk */}
          <div className="lg:col-span-5">
            <div className="clip-card-tr relative aspect-square overflow-hidden border border-cyan-400/25 bg-[#050a14]">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="bg-tactical-grid flex h-full w-full items-center justify-center text-6xl text-cyan-400/40">
                  📦
                </div>
              )}

              {promo && (
                <span className="absolute right-4 top-4 rounded bg-gradient-to-r from-rose-500 to-amber-500 px-3 py-1 font-display text-xs font-black tracking-wider text-white shadow-lg">
                  PROMO -{disc}%
                </span>
              )}
            </div>
          </div>

          {/* Kanan: Detail, Deskripsi & Tingkat Kelayakan */}
          <div className="space-y-5 lg:col-span-7">
            <div className="rounded-2xl border border-cyan-400/25 bg-[#0b1322]/90 p-6 backdrop-blur-xl sm:p-8">
              <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#00e5ff]">
                {product.category} {product.brand ? `· ${product.brand}` : ''}{' '}
                {product.sku ? `· SKU ${product.sku}` : ''}
              </p>

              {/* Nama Produk */}
              <h1 className="font-display mt-2 text-2xl font-black text-white sm:text-3xl">
                {product.name}
              </h1>

              {/* Harga (Normal vs Promo Coret) */}
              <div className="mt-5 rounded-xl border border-white/10 bg-[#050a14]/80 p-4">
                {promo && product.promoPrice ? (
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-sm font-semibold text-slate-400 line-through">
                        {rupiah(product.price)}
                      </span>
                      <span className="rounded bg-rose-500/20 px-2 py-0.5 font-display text-[10px] font-black text-rose-300">
                        HEMAT {rupiah(product.price - product.promoPrice)}
                      </span>
                    </div>
                    <p className="font-display mt-1 text-3xl font-black text-rose-400">
                      {rupiah(product.promoPrice)}
                    </p>
                    {(product.promoStart || product.promoEnd) && (
                      <p className="mt-2 text-xs text-amber-300">
                        ⏱ Periode Promo: <b>{formatShortDate(product.promoStart)}</b> s/d{' '}
                        <b>{formatShortDate(product.promoEnd)}</b>
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="font-display text-3xl font-black text-[#00e5ff]">
                    {rupiah(product.price)}
                  </p>
                )}
              </div>

              {/* Tingkat Kelayakan & Stok */}
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4">
                  <p className="font-display text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                    TINGKAT KELAYAKAN
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-white">{product.condition}</p>
                </div>

                <div className="rounded-xl border border-cyan-400/25 bg-[#050a14]/70 p-4">
                  <p className="font-display text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    KETERSEDIAAN STOK
                  </p>
                  <p
                    className={`mt-1 text-sm font-extrabold ${
                      outOfStock ? 'text-red-400' : 'text-[#00e5ff]'
                    }`}
                  >
                    {outOfStock ? 'Stok Habis' : `Tersedia ${product.stock} Unit`}
                  </p>
                </div>
              </div>

              {/* Deskripsi Singkat */}
              <div className="mt-5 border-t border-white/10 pt-5">
                <h2 className="font-display text-xs font-bold uppercase tracking-widest text-slate-300">
                  DESKRIPSI SINGKAT
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                  {product.description ||
                    'Unit telah melalui pengecekan teknisi SQUID.NET. Hubungi kami via WhatsApp jika ingin menanyakan detail tes benchmark atau kelengkapan dus.'}
                </p>
              </div>

              {/* Tombol Tambah Keranjang (terhubung ke MongoDB /api/cart) */}
              <div className="mt-6 border-t border-white/10 pt-5">
                <AddToCart productId={product.id} stock={product.stock} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}