'use client';
import { useState } from 'react';
import { Modal, StatusBanner, useAction } from '@/components/admin/common';
import { IconSearch } from '@/components/Icons';
import { SkeletonList } from '@/components/Motion';
import { api } from '@/lib/api';
import { useAuthFetch } from '@/lib/useFetch';

type Stock = {
  id: string;
  sku: string;
  name: string;
  stockOnHand: number;
  stockReserved: number;
  availableStock: number;
  minStockThreshold: number;
};

type Movement = {
  _id?: string;
  id?: string;
  type: string;
  quantityDelta?: number;
  quantity?: number;
  note?: string;
  createdAt?: string;
};

export default function AdminStockPage() {
  const [tab, setTab] = useState<'all' | 'low'>('all');
  const [search, setSearch] = useState('');
  const [historyProduct, setHistoryProduct] = useState<Stock | null>(null);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const url = tab === 'low' ? '/api/stock/low' : `/api/stock/products?limit=40&search=${encodeURIComponent(search)}`;
  const { data, loading, error, load } = useAuthFetch<Stock[]>(url);
  const { run, busy, note, clearNote } = useAction(load);

  async function openHistory(p: Stock) {
    setHistoryProduct(p);
    setLoadingHistory(true);
    setMovements([]);
    try {
      const r = await api<Movement[]>(`/api/stock/${p.id}/movements`);
      if (r.success && Array.isArray(r.data)) setMovements(r.data);
    } catch {
      setMovements([]);
    } finally {
      setLoadingHistory(false);
    }
  }

  return (
    <div className="animate-fade space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Inventori Gudang</p>
          <h1 className="text-2xl font-black sm:text-3xl">Stok, Opname &amp; RMA</h1>
        </div>

        <div className="inline-flex rounded-xl border border-line bg-surface p-1">
          <button type="button" onClick={() => setTab('all')} className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${tab === 'all' ? 'bg-brand text-white dark:text-[#09101d]' : 'text-muted'}`}>
            Semua Produk
          </button>
          <button type="button" onClick={() => setTab('low')} className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${tab === 'low' ? 'bg-red-500 text-white' : 'text-muted'}`}>
            Stok Menipis
          </button>
        </div>
      </div>

      {tab === 'all' && (
        <div className="relative">
          <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input className="field !pl-10" placeholder="Cari nama produk atau SKU..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      )}

      <StatusBanner note={note} error={error} onClear={clearNote} />

      {loading && !data ? (
        <SkeletonList count={3} />
      ) : !data?.length ? (
        <div className="card py-10 text-center text-sm text-muted">
          {tab === 'low' ? 'Tidak ada produk dengan stok menipis.' : 'Produk tidak ditemukan.'}
        </div>
      ) : (
        <div className="space-y-4">
          {data.map((p) => {
            const isLow = p.availableStock <= p.minStockThreshold;
            return (
              <div key={p.id} className="card space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-black">{p.name}</h2>
                      <span className="badge bg-surface-2 text-muted">{p.sku}</span>
                      {isLow && <span className="badge bg-red-500/15 text-red-500">Menipis</span>}
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      Fisik <b>{p.stockOnHand}</b> · Dipesan <b>{p.stockReserved}</b> · Tersedia <b className={isLow ? 'text-red-500' : 'text-brand'}>{p.availableStock}</b>
                    </p>
                  </div>
                  <button type="button" className="ghost py-1.5 text-xs" onClick={() => void openHistory(p)}>
                    Riwayat Mutasi
                  </button>
                </div>

                <div className="grid gap-2.5 border-t border-line pt-3 lg:grid-cols-3">
                  {/* Restock */}
                  <form
                    className="flex gap-2"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const qty = Number(new FormData(form).get('quantity'));
                      if (await run('/api/stock/restock', 'POST', { productId: p.id, quantity: qty }, 'Stok berhasil ditambah ✓')) form.reset();
                    }}
                  >
                    <input className="field text-xs" name="quantity" type="number" min={1} required placeholder="Qty masuk" />
                    <button className="btn shrink-0 px-3 py-2 text-xs" disabled={busy}>+ Restock</button>
                  </form>

                  {/* Adjustment */}
                  <form
                    className="flex gap-2"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const f = new FormData(form);
                      if (await run('/api/stock/adjustment', 'POST', { productId: p.id, countedStock: Number(f.get('counted')), note: String(f.get('note')) }, 'Opname tersimpan ✓')) form.reset();
                    }}
                  >
                    <input className="field !w-24 text-xs" name="counted" type="number" min={0} required placeholder="Fisik" />
                    <input className="field text-xs" name="note" required minLength={5} placeholder="Alasan opname" />
                    <button className="ghost shrink-0 px-3 py-2 text-xs" disabled={busy}>Opname</button>
                  </form>

                  {/* RMA Return */}
                  <form
                    className="flex flex-wrap gap-2"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const f = new FormData(form);
                      if (await run('/api/stock/rma-return', 'POST', {
                        productId: p.id,
                        serialNumber: String(f.get('serialNumber')),
                        restockable: f.get('restockable') === 'on',
                        note: String(f.get('note')),
                      }, 'RMA Return tercatat ✓')) form.reset();
                    }}
                  >
                    <input className="field !w-28 text-xs" name="serialNumber" required placeholder="S/N RMA" />
                    <input className="field flex-1 text-xs" name="note" required minLength={5} placeholder="Catatan RMA" />
                    <label className="flex items-center gap-1 text-[11px] font-semibold">
                      <input type="checkbox" name="restockable" className="accent-brand" /> Layak jual
                    </label>
                    <button className="ghost shrink-0 px-3 py-2 text-xs" disabled={busy}>RMA</button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={Boolean(historyProduct)} title={`Riwayat Mutasi: ${historyProduct?.name ?? ''}`} onClose={() => setHistoryProduct(null)}>
        {loadingHistory ? (
          <SkeletonList count={2} />
        ) : !movements.length ? (
          <p className="text-sm text-muted">Belum ada catatan mutasi stok.</p>
        ) : (
          <div className="space-y-2">
            {movements.map((m, i) => (
              <div key={m._id ?? m.id ?? i} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-bg p-3 text-xs">
                <div>
                  <span className="badge bg-brand/12 text-brand">{m.type}</span>
                  {m.note && <p className="mt-1 text-muted">{m.note}</p>}
                </div>
                <div className="text-right">
                  <p className="font-black">{m.quantityDelta ?? m.quantity ?? 0}</p>
                  {m.createdAt && <p className="text-[11px] text-muted">{new Date(m.createdAt).toLocaleString('id-ID')}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
