import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Izinkan buka dev server dari IP jaringan lokal (mis. dari HP). Hanya berlaku di `next dev`.
  allowedDevOrigins: ["192.168.56.1"],
  cacheComponents: true,
  // exceljs (ekspor XLSX) dijalankan dari node_modules, tidak dibundel: dependensi opsionalnya
  // (unzipper → AWS SDK, hanya untuk membaca zip) tidak kita pakai.
  serverExternalPackages: ["exceljs"],
  partialPrefetching: true,
  // Jangan umumkan framework di header respons.
  poweredByHeader: false,
  // Header keamanan dasar untuk semua halaman. CSP penuh (script-src) sengaja tidak dipasang
  // karena Next menyisipkan skrip inline; frame-ancestors cukup untuk mencegah clickjacking.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
    ];
  },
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
