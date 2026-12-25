import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddToCart } from '@/components/AddToCart';
import { ProductGallery } from '@/components/ProductGallery';
import { getPublic, rupiah } from '@/lib/api';

type Product = {
  id: string;
  name: string;
  brand: string;
  shortCaption: string;
  detailedDescription: string | null;
  sellingPrice: number;
  availableStock: number;
  images: { url: string }[];
  specs: Record<string, string | number | boolean>;
};

type Props = { params: Promise<{ slug: string }> };
const load = async ({ params }: Props) =>
  getPublic<Product>(`/api/products/${encodeURIComponent((await params).slug)}`);

export async function generateMetadata(props: Props) {
  const p = await load(props);
  return p ? { title: `${p.name} | SQUID.NET`, description: p.shortCaption } : {};
}

export default async function ProductDetailPage(props: Props) {
  const p = await load(props);
  if (!p) notFound();

  return (
    <div className="animate-fade space-y-5">
      <Link href="/shop" className="text-xs font-bold text-brand hover:underline">
        ← Kembali ke Toko Komponen
      </Link>

      <div className="grid items-start gap-6 md:grid-cols-2">
        <ProductGallery name={p.name} images={p.images ?? []} />

        <div className="card space-y-4 p-6">
          <div className="space-y-1">
            <span className="badge bg-brand/12 text-brand">{p.brand}</span>
            <h1 className="text-2xl font-black sm:text-3xl">{p.name}</h1>
          </div>

          <div className="flex items-baseline justify-between border-y border-line py-3">
            <p className="text-2xl font-black text-brand sm:text-3xl">{rupiah(p.sellingPrice)}</p>
            <span className="text-xs font-bold text-muted">
              {p.availableStock > 0 ? `Tersedia ${p.availableStock} unit` : 'Stok habis'}
            </span>
          </div>

          <p className="text-sm font-medium">{p.shortCaption}</p>
          {p.detailedDescription && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted">{p.detailedDescription}</p>
          )}

          {p.specs && Object.keys(p.specs).length > 0 && (
            <div className="space-y-2 rounded-2xl bg-bg p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Spesifikasi</p>
              {Object.entries(p.specs).map(([k, v]) => (
                <p key={k} className="flex justify-between gap-4 border-b border-line/60 pb-1.5 text-xs sm:text-sm last:border-none last:pb-0">
                  <span className="text-muted">{k}</span>
                  <span className="text-right font-semibold">{String(v)}</span>
                </p>
              ))}
            </div>
          )}

          <AddToCart productId={p.id} stock={p.availableStock} />
        </div>
      </div>
    </div>
  );
}
