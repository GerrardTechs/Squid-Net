# SQUID.NET — Web Publik & Panel Operasional

Platform web terpadu untuk **SQUID.NET Bandar Lampung** (Warnet Gaming PC Regular & VIP, Rental PS3/PS4, Jasa Service PC/Laptop, dan Toko Komponen Komputer). Dibangun menggunakan **Next.js (App Router)**, **TypeScript**, dan **Tailwind CSS v4**, terhubung langsung ke backend REST API (`squid-net-be` di Render), MongoDB Atlas, Midtrans, serta Supabase Storage untuk media gambar.

---

## Fitur Utama

### 1. Web Publik & Pelanggan
* **Landing Page Interaktif:** Banner promosi dinamis (slider auto-play dari `/api/banners` dengan fallback Hero default), Portal 3 Pilar, testimoni lokal, dan peta lokasi Google Maps.
* **Warnet & Rental Console:** Tab tarif interaktif (**PC Regular**, **PC VIP**, **PS3 & PS4**) dan form cepat **Request Game** langsung ke WhatsApp.
* **Jasa Service PC & Laptop:** Katalog layanan dinamis (`/services`), form booking tiket servis online, pelacakan progres status (*stepper*), persetujuan/penolakan *quote* teknisi, hingga pembayaran via Midtrans (`/my-services`).
* **Toko Komponen:** Katalog dengan filter kategori, merek, harga, stok tersedia, dan pencarian (`/shop`), galeri foto produk, keranjang belanja (`/cart`), checkout idempoten ke Midtrans (`/checkout`), serta riwayat pesanan & nomor resi (`/orders`).
* **UI/UX & SEO:** Mendukung **Light & Dark Mode**, animasi transisi fluid, responsif di mobile hingga desktop, serta dukungan SEO (`Metadata API`, JSON-LD `ComputerRepair`, `robots.txt`, dan `sitemap.xml`).

### 2. Panel Operasional (`/admin`)
Akses khusus staf dengan **Role-Based Access Control (RBAC)** dan antarmuka terpisah (sidebar desktop + drawer mobile) tanpa mencampuri tampilan navbar publik:
* **Dashboard (`ADMIN`):** Laporan ringkasan transaksi dengan filter rentang tanggal dan peringatan stok menipis.
* **Produk (`ADMIN`):** Full CRUD produk, aktif/nonaktifkan, serta upload & hapus multi-gambar.
* **Layanan Servis (`ADMIN`):** Full CRUD layanan servis, pengaturan tarif/estimasi, dan upload gambar layanan.
* **Banner Depan (`ADMIN`):** Full CRUD banner promosi beranda (disarankan 1600×600 px, maks 2 MB).
* **Pesanan / Order (`ADMIN`, `STAFF_GUDANG`):** Filter status & nomor order, update status (*Packing*, *Shipped* + resi, *Ready for Pickup*, *Completed*), pencatatan serial number, pembatalan, *payment review*, dan pelacak garansi S/N.
* **Tiket Servis (`ADMIN`, `TEKNISI`):** Kelola alur perbaikan, pembuatan *quote* (diagnosa, biaya jasa, sparepart), input S/N sparepart, dan pelacak S/N servis.
* **Stok & RMA (`ADMIN`, `STAFF_GUDANG`):** Daftar stok & filter stok menipis, restock, stok opname (*adjustment*), RMA return, dan riwayat mutasi stok.
* **Pengguna (`ADMIN`):** Daftar akun, tambah akun staf/teknisi/admin, ubah role, dan aktif/nonaktifkan akun.

---

## Tech Stack

* **Framework:** Next.js 16 (App Router) & React 19
* **Bahasa:** TypeScript (strict)
* **Styling:** Tailwind CSS v4 + `next-themes` (Light/Dark Mode) + Font Poppins (`next/font/google`)
* **Backend & Layanan:** Express/Node.js API (Render), MongoDB Atlas, Supabase Storage (Public Bucket), Midtrans Payment Gateway

---

## Struktur Proyek Ringkas

```text
src/
├── app/
│   ├── admin/          # Panel operasional (Dashboard, Products, Services, Banners, Orders, Tickets, Stock, Users)
│   ├── cart/           # Keranjang belanja
│   ├── checkout/       # Checkout & Midtrans
│   ├── login/          # Halaman masuk
│   ├── register/       # Halaman daftar
│   ├── my-services/    # Daftar & detail tiket servis pelanggan
│   ├── orders/         # Daftar & detail pesanan pelanggan
│   ├── services/       # Katalog & booking layanan servis
│   ├── shop/           # Katalog & detail produk komponen
│   ├── globals.css     # Theme tokens, komponen UI, & animasi
│   ├── layout.tsx      # Root layout (Font, Theme, Auth, Cart, AppShell)
│   ├── page.tsx        # Landing page utama
│   ├── robots.ts       # Konfigurasi robots.txt
│   └── sitemap.ts      # Sitemap dinamis
├── components/         # Komponen UI (Navbar, Footer, BannerSlider, Warnet, Shop, Tickets, admin/common)
├── data/               # Konfigurasi statis tarif Warnet & nomor WhatsApp (warnet.ts)
└── lib/                # API client + auto-refresh token (api.ts), AuthContext, CartContext, useAuthFetch
```

---

## Menjalankan Secara Lokal

### 1. Prasyarat
* Node.js versi **20+**
* Backend `squid-net-be` sudah berjalan (lokal atau live di Render)

### 2. Instalasi & Konfigurasi
```bash
# Install dependensi
npm install

# Salin template environment variable
cp .env.example .env.local
# (Di Windows CMD gunakan: copy .env.example .env.local)
```

Sesuaikan isi `.env.local`:
```env
NEXT_PUBLIC_API_URL=https://squid-net-be.onrender.com
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_WHATSAPP_NUMBER=6281929967726
```

### 3. Jalankan Server Development
```bash
npm run dev
```
Buka **`http://localhost:3000`** di browser (gunakan `localhost`, bukan IP lokal, agar cookie refresh token dan CORS berjalan normal).
* Akses Web Publik: `http://localhost:3000`
* Akses Panel Admin: `http://localhost:3000/admin`

### 4. Uji Build Production
```bash
npm run build
npm run start
```

---

## Panduan Deploy ke Vercel

1. Push repositori ini ke GitHub, lalu **Import Project** di dashboard Vercel.
2. Tambahkan **Environment Variables** di Vercel:
   * `NEXT_PUBLIC_API_URL` → `https://squid-net-be.onrender.com`
   * `NEXT_PUBLIC_SITE_URL` → `https://<domain-kamu>.vercel.app` (atau domain custom `.my.id`)
   * `NEXT_PUBLIC_WHATSAPP_NUMBER` → `6281929967726`
3. Setelah deploy selesai, tambahkan URL frontend Vercel (tanpa tanda `/` di akhir) ke variabel **`CORS_ORIGINS`** di dashboard Render backend, lalu tunggu redeploy selesai.
4. Pastikan bucket gambar di **Supabase Storage** berstatus **Public** dan domain host-nya sudah terdaftar di `next.config.ts`.

---

## Catatan Operasional

* **Edit Tarif Warnet:** Ubah data harga dan spesifikasi zona PC Regular, PC VIP, serta PS3/PS4 di `src/data/warnet.ts`.
* **Keamanan Akses Admin:** Tombol panel admin sengaja tidak ditampilkan di navbar web publik. Staf dan admin cukup mengakses `/admin` secara langsung melalui URL.