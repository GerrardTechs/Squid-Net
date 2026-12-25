import type { MetadataRoute } from 'next';
import { getPublic } from '@/lib/api';

const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, products] = await Promise.all([
    getPublic<{ slug: string }[]>('/api/services'),
    getPublic<{ slug: string }[]>('/api/products?limit=100'),
  ]);
  return [
    '',
    '/shop',
    '/services',
    ...(services ?? []).map((s) => `/services/${s.slug}`),
    ...(products ?? []).map((p) => `/shop/${p.slug}`),
  ].map((path) => ({ url: site + path }));
}
