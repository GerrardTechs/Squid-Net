'use client';
import Image from 'next/image';
import { useState } from 'react';

export function ProductGallery({ name, images }: { name: string; images: { url: string }[] }) {
  const [idx, setIdx] = useState(0);
  const current = images[idx] ?? images[0];

  if (!current) {
    return (
      <div className="card flex aspect-square items-center justify-center text-sm text-muted">
        Belum ada foto produk
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-line bg-surface">
        <Image
          key={current.url}
          src={current.url}
          alt={name}
          width={900}
          height={900}
          quality={90}
          sizes="(min-width:768px) 50vw, 100vw"
          className="animate-fade h-full w-full object-cover"
        />
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2.5">
          {images.map((img, i) => (
            <button
              key={img.url}
              type="button"
              onClick={() => setIdx(i)}
              className={`overflow-hidden rounded-2xl border-2 transition ${
                i === idx ? 'border-brand ring-2 ring-brand/25' : 'border-line opacity-75 hover:opacity-100'
              }`}
            >
              <Image
                src={img.url}
                alt={`${name} ${i + 1}`}
                width={240}
                height={240}
                quality={75}
                className="aspect-square w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
