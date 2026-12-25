export interface WarnetZone {
  id: string;
  label: string;
  tagline: string;
  desc: string;
  specs: string[];
  prices: { label: string; price: number; popular?: boolean }[];
}

export const zones: WarnetZone[] = [
  {
    id: 'regular',
    label: 'PC Regular',
    tagline: 'Hemat & Stabil',
    desc: 'Cocok buat push rank harian, nugas, atau mabar lama tanpa bikin kantong tipis.',
    specs: ['Koneksi Fiber Stabil', 'Headset & Keyboard Gaming', 'AC Dingin & Nyaman', 'Bisa Request Game'],
    prices: [
      { label: 'Per Jam', price: 6000 },
      { label: 'Paket 3 Jam', price: 15000, popular: true },
      { label: 'Paket 5 Jam', price: 24000 },
      { label: 'Paket Malam', price: 22000 },
    ],
  },
  {
    id: 'vip',
    label: 'PC VIP',
    tagline: 'Performa Maksimal',
    desc: 'Layar lega, FPS lebih tinggi, kursi ergonomis, dan suasana fokus untuk game AAA maupun kompetitif.',
    specs: ['Monitor High Refresh Rate', 'Performa GPU Lebih Kencang', 'Kursi Gaming Nyaman', 'Ruang Lebih Privat'],
    prices: [
      { label: 'Per Jam', price: 10000 },
      { label: 'Paket 3 Jam', price: 27000, popular: true },
      { label: 'Paket 5 Jam', price: 42000 },
      { label: 'Paket Malam', price: 35000 },
    ],
  },
  {
    id: 'console',
    label: 'PS3 & PS4',
    tagline: 'Mabar Santai',
    desc: 'Sofa empuk & layar besar buat tanding bola, racing, dan fighting bareng teman.',
    specs: ['Stik Responsif Terawat', 'Update Bola & Game Populer', 'Layar TV Besar', 'Tersedia Snack & Minuman'],
    prices: [
      { label: 'PS3 / Jam', price: 8000 },
      { label: 'PS4 / Jam', price: 12000 },
      { label: 'Paket 3 Jam PS4', price: 32000, popular: true },
    ],
  },
];

export const WA = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '6281929967726'}`;
