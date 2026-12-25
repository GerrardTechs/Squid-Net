import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookingForm } from '@/components/BookingForm';
import { ServiceCard, type Service } from '@/components/ServiceCard';
import { getPublic } from '@/lib/api';

type Props = { params: Promise<{ slug: string }> };
const load = async ({ params }: Props) =>
  getPublic<Service>(`/api/services/${encodeURIComponent((await params).slug)}`);

export async function generateMetadata(props: Props) {
  const s = await load(props);
  return s ? { title: `${s.name} | SQUID.NET`, description: s.description } : {};
}

export default async function ServiceDetailPage(props: Props) {
  const s = await load(props);
  if (!s) notFound();
  return (
    <div className="animate-fade space-y-5">
      <Link href="/services" className="text-xs font-bold text-brand hover:underline">
        ← Semua Layanan Servis
      </Link>
      <div className="grid items-start gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2"><ServiceCard s={s} /></div>
        <div className="lg:col-span-3"><BookingForm service={s} /></div>
      </div>
    </div>
  );
}
