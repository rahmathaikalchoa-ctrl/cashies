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
