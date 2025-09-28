/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Using Next.js 14 App Router
  experimental: {
    // Keep this empty for now unless a specific server component external package is needed
  },
  // Image optimization with next/image. Supabase Storage is often served via a CDN.
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co', // For Supabase Storage and avatars
      },
      // Add other external image domains if necessary (e.g., CMS)
    ],
  },
  // Add PWA configuration later (Phase 2)
};

module.exports = nextConfig;
