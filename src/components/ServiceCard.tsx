import Link from 'next/link';
import Image from 'next/image';
import { rupiah } from '@/lib/api';
import { IconWrench } from './Icons';

export type Service = {
  _id: string;
  code?: string;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  diagnosisFee: number;
  estimatedDays: number;
  deviceTypes: ('PC' | 'LAPTOP')[];
  image?: { url: string };
};

export function ServiceCard({ s }: { s: Service }) {
  return (
    <article className="card card-hover group flex flex-col justify-between gap-4 p-4">
      <div className="space-y-3">
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-surface-2">
          {s.image ? (
            <Image
              src={s.image.url}
              alt={s.name}
              width={800}
              height={500}
              quality={90}
              sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand/15 to-accent/15 text-brand">
              <IconWrench className="size-10" />
            </div>
          )}
          {s.deviceTypes?.length > 0 && (
            <div className="absolute left-2.5 top-2.5 flex gap-1">
              {s.deviceTypes.map((d) => (
                <span key={d} className="badge bg-surface/90 text-ink backdrop-blur-sm">
                  {d}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base font-extrabold leading-snug">{s.name}</h3>
          <p className="line-clamp-3 text-xs leading-relaxed text-muted sm:text-sm">{s.description}</p>
        </div>
      </div>

      <div className="space-y-3 border-t border-line pt-3">
        <div>
          <p className="text-lg font-black text-brand">Mulai {rupiah(s.basePrice)}</p>
          <p className="text-xs text-muted">
            Diagnosa {rupiah(s.diagnosisFee)} · Estimasi ±{s.estimatedDays} hari
          </p>
        </div>
        <Link className="btn w-full text-center" href={`/services/${s.slug}`}>
          Booking Service
        </Link>
      </div>
    </article>
  );
}
