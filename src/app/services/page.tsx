import { ServiceCard, type Service } from '@/components/ServiceCard';
import { getPublic } from '@/lib/api';

export const revalidate = 60;
export const metadata = { title: 'Jasa Service PC & Laptop | SQUID.NET Bandar Lampung' };

export default async function ServicesPage() {
  const services = await getPublic<Service[]>('/api/services');
  return (
    <div className="animate-fade space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Bengkel Resmi</p>
        <h1 className="mt-1 text-3xl font-black">Jasa Service PC &amp; Laptop</h1>
        <p className="mt-1 text-sm text-muted">Pilih layanan yang sesuai, buat tiket online, dan pantau setiap tahap pengerjaan.</p>
      </div>
      {!services?.length ? (
        <div className="card text-sm text-muted">Layanan belum tersedia saat ini.</div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <ServiceCard key={s._id} s={s} />
          ))}
        </div>
      )}
    </div>
  );
}
