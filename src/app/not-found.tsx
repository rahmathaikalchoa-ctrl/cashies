import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
      <p className="text-5xl font-bold">404</p>
      <p className="text-muted-foreground">Halaman atau data yang kamu cari tidak ditemukan.</p>
      <Link href="/dashboard" className="font-medium underline">Kembali ke dashboard</Link>
    </main>
  );
}
