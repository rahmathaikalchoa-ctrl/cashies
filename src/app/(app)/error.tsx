"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Error boundary halaman aplikasi. Biasanya muncul bila Supabase sedang tidak bisa
 * dihubungi (mis. proyek free tier di-pause setelah 7 hari tidak dipakai) atau koneksi putus.
 */
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest =
    typeof error === "object" && error !== null && "digest" in error ? String(error.digest) : null;
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
      <p className="text-lg font-semibold">Data gagal dimuat</p>
      <p className="max-w-sm text-sm text-muted-foreground">
        Server sedang tidak bisa dihubungi atau koneksi internetmu terputus. Coba lagi sebentar.
      </p>
      {digest && <p className="text-xs text-muted-foreground">Kode: {digest}</p>}
      <div className="mt-2 flex gap-2">
        <Button className="h-11 px-6" onClick={() => retry()}>
          Coba lagi
        </Button>
        <Link href="/dashboard" className={cn(buttonVariants({ variant: "outline" }), "h-11 px-6")}>
          Ke Beranda
        </Link>
      </div>
    </div>
  );
}
