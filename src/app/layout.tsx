import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import { AppShell } from '@/components/AppShell';
import { AuthProvider } from '@/lib/auth';
import { CartProvider } from '@/lib/cart';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-poppins',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://squid-net.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'SQUID.NET Bandar Lampung | Warnet Gaming, Rental PS3/PS4 & Jasa Service PC',
  description:
    'Warnet PC Regular & VIP, rental PS3/PS4, jasa service laptop & rakit PC transparan, serta toko komponen bergaransi di Telukbetung Selatan, Bandar Lampung.',
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: siteUrl,
    siteName: 'SQUID.NET',
    title: 'SQUID.NET Bandar Lampung | Warnet Gaming, Rental PS3/PS4 & Jasa Service PC',
    description:
      'Warnet PC Regular & VIP, rental PS3/PS4, jasa service laptop & rakit PC transparan, serta toko komponen bergaransi di Telukbetung Selatan, Bandar Lampung.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={poppins.variable} suppressHydrationWarning>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'SQUID.NET',
              url: siteUrl,
            }),
          }}
        />
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <AuthProvider>
            <CartProvider>
              <AppShell>{children}</AppShell>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}