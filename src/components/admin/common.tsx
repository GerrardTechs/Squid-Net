'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { errorText } from '@/lib/auth';
import { IconClose, IconUpload } from '@/components/Icons';

export function useAction(reload: () => Promise<void>) {
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(path: string, method: string, body?: object, successMsg = 'Berhasil disimpan ✓') {
    setBusy(true);
    setNote(null);
    let ok = false;
    try {
      const r = await api(path, {
        method,
        ...(body && { body: body instanceof FormData ? body : JSON.stringify(body) }),
      });
      ok = r.success;
      setNote({ ok, text: ok ? successMsg : errorText(r) });
      if (ok) await reload();
    } catch {
      setNote({ ok: false, text: 'Server tidak bisa dihubungi.' });
    }
    setBusy(false);
    return ok;
  }

  return { run, busy, note, clearNote: () => setNote(null) };
}

export function StatusBanner({
  note,
  error,
  onClear,
}: {
  note: { ok: boolean; text: string } | null;
  error?: string;
  onClear?: () => void;
}) {
  if (!note && !error) return null;
  const isOk = note ? note.ok : false;
  const msg = note ? note.text : error;
  return (
    <div
      role="status"
      className={`animate-fade flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold ${
        isOk
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
          : 'border-red-500/30 bg-red-500/10 text-red-500'
      }`}
    >
      <span>{msg}</span>
      {onClear && (
        <button type="button" onClick={onClear} className="opacity-70 hover:opacity-100">
          <IconClose className="size-4" />
        </button>
      )}
    </div>
  );
}

export function Upload({
  field,
  multiple,
  label = 'Upload Gambar',
  onPick,
}: {
  field: string;
  multiple?: boolean;
  label?: string;
  onPick: (form: FormData) => void;
}) {
  const [warn, setWarn] = useState('');
  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <label className="ghost cursor-pointer text-xs">
        <IconUpload className="size-3.5" />
        {label}
        <input
          hidden
          type="file"
          multiple={multiple}
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = '';
            if (!files.length) return;
            if (files.length > 4 || files.some((f) => f.size > 2 * 1024 * 1024)) {
              return setWarn('Maks 4 file, masing-masing 2 MB.');
            }
            setWarn('');
            const form = new FormData();
            files.forEach((f) => form.append(field, f));
            onPick(form);
          }}
        />
      </label>
      {warn && <span role="alert" className="text-xs font-semibold text-red-500">{warn}</span>}
    </div>
  );
}

export function formValues(form: HTMLFormElement, numbers: string[]) {
  return Object.fromEntries(
    [...new FormData(form)]
      .filter(([, v]) => v !== '')
      .map(([k, v]) => [k, numbers.includes(k) ? Number(v) : v])
  );
}

export function Field({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block space-y-1 text-xs font-semibold text-muted">
      <span>{label}</span>
      <input className="field" {...props} />
    </label>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="animate-fade fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="card animate-scale max-h-[90vh] w-full max-w-2xl overflow-y-auto p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-line pb-3">
          <h2 className="text-lg font-black">{title}</h2>
          <button type="button" onClick={onClose} className="ghost p-2" aria-label="Tutup">
            <IconClose className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
