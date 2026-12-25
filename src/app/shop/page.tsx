import Image from 'next/image';
import Link from 'next/link';
import { API, rupiah, type Res } from '@/lib/api';

export const metadata = { title: 'Toko Komponen PC | SQUID.NET Bandar Lampung' };

type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  sellingPrice: number;
  availableStock: number;
  images: { url: string }[];
};

const CATEGORIES = ['CPU', 'GPU', 'MOTHERBOARD', 'RAM', 'STORAGE', 'PSU', 'CASE', 'COOLER', 'MONITOR', 'PERIPHERAL', 'ACCESSORY'];
const KEYS = ['search', 'category', 'brand', 'minPrice', 'maxPrice', 'inStockOnly', 'sortBy', 'page'];

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const q = new URLSearchParams(KEYS.flatMap((k) => (sp[k] ? [[k, sp[k]!]] : [])));
  q.set('limit', '12');

  const res: Res<Product[]> | null = await fetch(`${API}/api/products?${q}`, { cache: 'no-store' })
    .then((r) => r.json())
    .catch(() => null);

  const page = Number(sp.page ?? 1);
  const pages = res?.meta?.totalPages ?? 1;
  const link = (p: number) => {
    const n = new URLSearchParams(q);
    n.set('page', String(p));
    n.delete('limit');
    return `/shop?${n}`;
  };

  return (
    <div className="animate-fade space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Katalog Produk</p>
        <h1 className="mt-1 text-3xl font-black">Toko Komponen</h1>
        <p className="mt-1 text-sm text-muted">Stok terverifikasi real-time, bergaransi resmi dengan pencatatan serial number.</p>
      </div>

      <form className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input className="field" name="search" placeholder="Cari produk..." defaultValue={sp.search} />
        <select className="field" name="category" defaultValue={sp.category ?? ''}>
          <option value="">Semua kategori</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input className="field" name="brand" placeholder="Merek" defaultValue={sp.brand} />
        <select className="field" name="sortBy" defaultValue={sp.sortBy ?? 'newest'}>
          <option value="newest">Terbaru</option>
          <option value="price_asc">Harga Termurah</option>
          <option value="price_desc">Harga Termahal</option>
          <option value="name_asc">Nama A-Z</option>
        </select>
        <input className="field" type="number" min="0" name="minPrice" placeholder="Harga min" defaultValue={sp.minPrice} />
        <input className="field" type="number" min="0" name="maxPrice" placeholder="Harga maks" defaultValue={sp.maxPrice} />
        <label className="flex items-center gap-2 px-1 text-sm font-medium">
          <input type="checkbox" name="inStockOnly" value="true" defaultChecked={sp.inStockOnly === 'true'} className="size-4 accent-brand" />
          Hanya stok tersedia
        </label>
        <div className="flex gap-2">
          <button className="btn flex-1">Terapkan</button>
          <Link href="/shop" className="ghost">Reset</Link>
        </div>
      </form>

      {!res?.success ? (
        <div className="card text-sm text-muted">{res?.message ?? 'Produk belum bisa dimuat.'}</div>
      ) : !res.data.length ? (
        <div className="card py-10 text-center text-sm text-muted">Tidak ada produk yang cocok dengan filter.</div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {res.data.map((p) => (
            <Link key={p.id} href={`/shop/${p.slug}`} className="card card-hover group flex flex-col justify-between gap-3 p-3.5">
              <div className="space-y-3">
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-surface-2">
                  {p.images[0] ? (
                    <Image
                      src={p.images[0].url}
                      alt={p.name}
                      width={800}
                      height={800}
                      quality={90}
                      sizes="(min-width:1024px) 25vw, 50vw"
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
                  <h2 className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug sm:text-base">{p.name}</h2>
                </div>
              </div>
              <p className="text-base font-black text-brand">{rupiah(p.sellingPrice)}</p>
            </Link>
          ))}
        </div>
      )}

      <div className="flex items-center justify-center gap-3 pt-2">
        {page > 1 && <Link className="ghost" href={link(page - 1)}>← Sebelumnya</Link>}
        <span className="text-sm font-semibold text-muted">Halaman {page} / {Math.max(pages, 1)}</span>
        {page < pages && <Link className="ghost" href={link(page + 1)}>Berikutnya →</Link>}
      </div>
    </div>
  );
}
