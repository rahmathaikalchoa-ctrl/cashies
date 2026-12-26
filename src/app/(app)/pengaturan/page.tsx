import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { logout } from "@/features/auth/actions";

export const metadata: Metadata = { title: "Pengaturan" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Lainnya" />
      <div className="max-w-xl">
      <ul className="mb-6 divide-y rounded-2xl border">
        <li><Link href="/kategori" className="flex min-h-12 items-center px-4">Kategori</Link></li>
        <li><Link href="/anggaran" className="flex min-h-12 items-center px-4">Anggaran</Link></li>
      </ul>
      <p className="mb-6 text-sm text-muted-foreground">
        Profil, awal bulan, ekspor data, dan hapus akun — dikerjakan di Fase 2 (P1).
      </p>
      <form action={logout}>
        <Button type="submit" variant="outline" className="h-11 w-full">Keluar</Button>
      </form>
      </div>
    </>
  );
}
