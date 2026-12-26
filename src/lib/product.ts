export type RawProduct = Record<string, unknown>;

export type Product = {
  id: string;
  slug?: string;
  sku?: string;
  name: string;
  category: string;
  brand: string;
  description: string;
  /** Tingkat kelayakan, contoh: "Baru (100%)", "Like New (95%)", "Layak Pakai (85%)" */
  condition: string;
  price: number;
  stock: number;
  imageUrl?: string;
  // Field Promo
  isPromo: boolean;
  promoPrice?: number;
  promoStart?: string;
  promoEnd?: string;
};

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');

function toNumber(val: unknown): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

function extractImage(raw: RawProduct): string | undefined {
  let candidate: unknown =
    raw.imageUrl ?? raw.image_url ?? raw.image ?? raw.thumbnail ?? raw.photoUrl;

  if (!candidate && Array.isArray(raw.images) && raw.images.length > 0) {
    const first = raw.images[0];
    candidate =
      typeof first === 'string'
        ? first
        : (first as Record<string, unknown>)?.url ??
          (first as Record<string, unknown>)?.imageUrl;
  }

  if (typeof candidate !== 'string' || !candidate.trim()) return undefined;
  const url = candidate.trim();
  if (/^(https?:\/\/|data:)/.test(url)) return url;
  return API_BASE ? `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}` : url;
}

export function normalizeProduct(raw: RawProduct): Product {
  const catObj = raw.category as Record<string, unknown> | string | undefined;
  const brandObj = raw.brand as Record<string, unknown> | string | undefined;
  const countObj = raw._count as Record<string, unknown> | undefined;

  const price = toNumber(
    raw.price ?? raw.sellingPrice ?? raw.sellPrice ?? raw.unitPrice ?? raw.basePrice
  );
  const stock = toNumber(
    raw.availableStock ?? raw.stockOnHand ?? raw.stock ?? raw.stockQty ?? raw.stockQuantity ?? countObj?.items  );
  const promoPriceRaw = raw.promoPrice ?? raw.discountPrice;

  return {
    id: String(raw.id ?? raw._id ?? raw.sku ?? raw.name ?? ''),
    slug: typeof raw.slug === 'string' ? raw.slug : undefined,
    sku: typeof raw.sku === 'string' ? raw.sku : undefined,
    name: String(raw.name ?? raw.title ?? 'Produk'),
    category:
      typeof catObj === 'string'
        ? catObj
        : typeof catObj?.name === 'string'
          ? catObj.name
          : 'KOMPONEN',
    brand:
      typeof brandObj === 'string'
        ? brandObj
        : typeof brandObj?.name === 'string'
          ? brandObj.name
          : '',
          description: String(raw.shortCaption ?? raw.detailedDescription ?? raw.description ?? ''),    condition: String(raw.condition ?? raw.conditionGrade ?? raw.kelayakan ?? 'Baru / Segel (100%)'),
    price,
    stock,
    imageUrl: extractImage(raw),
    isPromo: Boolean(raw.isPromo),
    promoPrice: promoPriceRaw != null ? toNumber(promoPriceRaw) : undefined,
    promoStart: typeof raw.promoStart === 'string' ? raw.promoStart : undefined,
    promoEnd: typeof raw.promoEnd === 'string' ? raw.promoEnd : undefined,
  };
}

/** Cek apakah promo sedang aktif pada waktu sekarang */
export function isPromoActive(p: Product): boolean {
  if (!p.isPromo || !p.promoPrice || p.promoPrice <= 0 || p.promoPrice >= p.price) {
    return false;
  }
  const now = Date.now();
  if (p.promoStart) {
    const start = new Date(p.promoStart).getTime();
    if (!Number.isNaN(start) && now < start) return false;
  }
  if (p.promoEnd) {
    // Berlaku sampai akhir hari tanggal promoEnd (23:59:59)
    const endDate = new Date(p.promoEnd);
    if (!Number.isNaN(endDate.getTime())) {
      if (p.promoEnd.length <= 10) endDate.setHours(23, 59, 59, 999);
      if (now > endDate.getTime()) return false;
    }
  }
  return true;
}

export function getEffectivePrice(p: Product): number {
  return isPromoActive(p) && p.promoPrice ? p.promoPrice : p.price;
}

export function getDiscountPercent(p: Product): number {
  if (!isPromoActive(p) || !p.promoPrice || p.price <= 0) return 0;
  return Math.round(((p.price - p.promoPrice) / p.price) * 100);
}

export function formatShortDate(iso?: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}