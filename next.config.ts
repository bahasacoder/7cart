import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: 'export', // Wajib untuk GitHub Pages
  basePath: '/7cart', // Menyesuaikan dengan nama repository GitHub Anda
  images: {
    unoptimized: true, // Wajib agar gambar tampil saat static export
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
