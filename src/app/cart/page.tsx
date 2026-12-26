'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SectionBackdrop } from '@/components/SectionBackdrop';
import { api, rupiah } from '@/lib/api';
import { useAuth } from '@/lib/auth';

type CartItem = {
  productId: string;
  name: string;
  price: number;
  stock: number;
  imageUrl?: string;
  qty: number;
};

const CART_KEY = 'squidnet_cart';

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [delivery, setDelivery] = useState<'PICKUP' | 'DELIVERY'>('PICKUP');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem(CART_KEY) || '[]'));
    } catch {
      setItems([]);
    }
  }, []);

  function sync(next: CartItem[]) {
    setItems(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  }

  function updateQty(productId: string, delta: number) {
    const next = items
      .map((item) => {
        if (item.productId !== productId) return item;
        const q = Math.min(item.stock || 99, item.qty + delta);
        return { ...item, qty: q };
      })
      .filter((item) => item.qty > 0);
    sync(next);
  }

  function removeItem(productId: string) {
    sync(items.filter((i) => i.productId !== productId));
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shippingCost = delivery === 'DELIVERY' ? 15000 : 0;
  const total = subtotal + shippingCost;

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!user) {
      router.push('/login?next=/cart');
      return;
    }
    if (items.length === 0) return;
    if (delivery === 'DELIVERY' && !address.trim()) {
      setError('Mohon isi alamat pengiriman lengkap.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.qty })),
          deliveryMethod: delivery,
          shippingAddress: delivery === 'PICKUP' ? 'Ambil di SQUID.NET Telukbetung' : address,
          phone,
          notes: note,
        }),
      });
      if (!res.success) throw new Error(res.message || 'Gagal memproses pesanan.');

      localStorage.removeItem(CART_KEY);
      setItems([]);
      router.push('/orders');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout gagal. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative left-1/2 min-h-screen w-screen -translate-x-1/2 overflow-x-hidden pb-20">
      {/* Header */}
      <section className="relative isolate border-b border-cyan-400/15 py-12">
        <SectionBackdrop imageSrc="/images/bg-hero.jpg" photoOpacity="opacity-30" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="font-display text-xs font-bold tracking-[0.25em] text-[#00e5ff]">
            CHECKOUT KOMPONEN
          </p>
          <h1 className="font-display mt-2 text-3xl font-black uppercase tracking-wide text-white">
            KERANJANG <span className="text-[#00e5ff]">BELANJA</span>
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        {items.length === 0 ? (
          <div className="card py-16 text-center">
            <p className="text-4xl">🛒</p>
            <h2 className="font-display mt-4 text-lg font-black text-white">
              Keranjang Kamu Masih Kosong
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Yuk lihat koleksi SSD, RAM, dan periferal gaming di toko kami.
            </p>
            <Link
              href="/shop"
              className="btn clip-tactical mt-6 !rounded-none font-display text-xs tracking-wider"
            >
              ▶ BUKA TOKO KOMPONEN
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Kiri: Daftar Item */}
            <div className="space-y-4 lg:col-span-7">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-cyan-400/20 bg-[#050a14]">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xl">📦</div>
                      )}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{item.name}</h3>
                      <p className="font-display mt-1 text-sm font-black text-[#00e5ff]">
                        {rupiah(item.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <div className="flex items-center gap-2 rounded-lg border border-cyan-400/25 bg-[#050a14] p-1">
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded text-sm font-bold text-slate-300 hover:bg-cyan-400/20 hover:text-white"
                      >
                        −
                      </button>
                      <span className="w-7 text-center font-display text-xs font-bold text-white">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded text-sm font-bold text-slate-300 hover:bg-cyan-400/20 hover:text-white"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="ghost !px-2.5 !py-1.5 text-xs text-red-400 hover:!border-red-500/50"
                      aria-label="Hapus item"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Kanan: Ringkasan & Checkout */}
            <form
              onSubmit={handleCheckout}
              className="h-fit rounded-2xl border border-cyan-400/30 bg-[#07101f]/90 p-6 backdrop-blur-xl lg:col-span-5"
            >
              <h2 className="font-display text-base font-black tracking-wider text-white">
                RINGKASAN PESANAN
              </h2>

              {/* Metode Pengambilan */}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {(
                  [
                    ['PICKUP', 'Ambil di Toko (Gratis)'],
                    ['DELIVERY', 'Kirim Kurir'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDelivery(key)}
                    className={`clip-tactical px-3 py-2.5 text-xs font-bold transition-all ${
                      delivery === key
                        ? 'bg-[#00e5ff] text-[#040812]'
                        : 'border border-cyan-400/25 bg-[#050a14]/70 text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="mt-4 space-y-3">
                {delivery === 'DELIVERY' && (
                  <textarea
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Alamat lengkap pengiriman..."
                    className="field resize-none"
                    required
                  />
                )}
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Nomor WhatsApp aktif (08xxx)"
                  className="field"
                  required
                />
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Catatan tambahan (opsional)"
                  className="field"
                />
              </div>

              {/* Rincian Biaya */}
              <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Subtotal ({items.reduce((a, b) => a + b.qty, 0)} item)</span>
                  <span>{rupiah(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Ongkos Kirim</span>
                  <span>{shippingCost === 0 ? 'Gratis' : rupiah(shippingCost)}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2.5 text-sm font-bold text-white">
                  <span>Total Bayar</span>
                  <span className="font-display text-lg font-black text-[#00e5ff]">
                    {rupiah(total)}
                  </span>
                </div>
              </div>

              {error && (
                <p className="mt-4 rounded-xl border border-red-400/40 bg-red-500/15 p-3 text-xs text-red-200">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn clip-tactical mt-5 w-full !rounded-none !py-3.5 font-display text-xs tracking-wider"
              >
                {submitting
                  ? 'MEMPROSES...'
                  : user
                    ? '▶ BUAT PESANAN SEKARANG'
                    : '▶ MASUK UNTUK CHECKOUT'}
              </button>
            </form>
          </div>
        )}
      </section>
    </main>
  );
}