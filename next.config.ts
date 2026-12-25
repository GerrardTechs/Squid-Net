import type { NextConfig } from 'next';

const config: NextConfig = {
  images: {
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ydgpjpojgaotobbblefu.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

export default config;
