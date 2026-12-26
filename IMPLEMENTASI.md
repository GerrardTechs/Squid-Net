# Panduan Implementasi UI Redesign SQUID.NET

Paket ini berisi seluruh aset gambar yang sudah dioptimasi + file tampilan baru untuk `squidnet-web-v2` tanpa mengubah logika API di `src/lib/`.

## 1. Salin Folder & File
Ekstrak isi zip ini langsung ke dalam folder root proyek `squidnet-web-v2/` kamu (pilih **Replace / Timpa** jika diminta):

- `public/images/bg-hero.jpg` → Background Hero (foto deretan PC warnet, digelapkan + grid)
- `public/images/bg-arena.jpg` → Background SQUID.NET Arena (foto koridor warnet, digelapkan + grid)
- `public/images/bg-tarif.jpg` → Background Daftar Tarif (foto main PS di TV, digelapkan + grid)
- `public/images/bg-service.jpg` → Background Jasa Service & Rakit PC (foto neon cyan-purple, digelapkan + grid)
- `public/images/logo-tactical.png` → Logo utama Navbar publik (cyan-blue crosshair squid)
- `public/images/logo-cyber.png` → Logo Sidebar Panel Admin (cyan-purple cyber squid)
- `public/images/logo-shield.png` → Alternatif logo perisai heksagonal
- `src/app/globals.css` → Token warna Tactical Sci-Fi (publik) & Dark Purple (`.admin-theme`)
- `src/components/SectionBackdrop.tsx` → Komponen layer foto gelap + gradasi vignette + grid taktis
- `src/components/Navbar.tsx` → Navbar baru dengan logo `logo-tactical.png`
- `src/app/page.tsx` → Halaman utama publik dengan 4 background foto kustom
- `src/app/admin/layout.tsx` → Layout Panel Admin tema Dark Purple + logo `logo-cyber.png`
- `src/app/admin/page.tsx` → Dashboard Admin baru (sekalian perbaikan format `Low Stock · Total`)

## 2. Atur Tingkat Kegelapan Foto (Opsional)
Buka `src/app/page.tsx`, cari props `photoOpacity` di `<SectionBackdrop ... />`:
- Lebih gelap: `opacity-20`
- Standar (rekomendasi): `opacity-26` sampai `opacity-30`
- Sedikit lebih terang: `opacity-35`

## 3. Jalankan & Verifikasi
```bash
npm run dev
# lalu cek build sebelum deploy ke Vercel:
npm run build
```
