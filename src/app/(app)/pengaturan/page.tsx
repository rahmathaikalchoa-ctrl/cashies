import { ChevronRight, Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { logout } from "@/features/auth/actions";
import { ProfileForm } from "@/features/profile/components/profile-form";
import { getProfile } from "@/features/profile/queries";
import { currentPeriod, formatPeriodLabel } from "@/lib/period";
import { getToday } from "@/lib/today";

export const metadata: Metadata = { title: "Pengaturan" };

const linkRow = "flex min-h-12 items-center justify-between gap-3 px-4 hover:bg-muted/50";

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Lainnya" />
      <div className="flex max-w-xl flex-col gap-6">
        <section aria-labelledby="profil-heading" className="flex flex-col gap-2">
          <h2 id="profil-heading" className="text-sm font-medium text-muted-foreground">Profil & periode</h2>
          <Suspense fallback={<div className="h-56 animate-pulse rounded-2xl bg-muted" />}>
            <Profile />
          </Suspense>
        </section>

        <ul className="divide-y overflow-hidden rounded-2xl border">
          <li>
            <Link href="/kategori" className={linkRow}>
              Kategori <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
            </Link>
          </li>
          <li>
            <Link href="/anggaran" className={linkRow}>
              Anggaran <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        </ul>

        <section aria-labelledby="ekspor-heading" className="flex flex-col gap-2">
          <h2 id="ekspor-heading" className="text-sm font-medium text-muted-foreground">Ekspor & backup</h2>
          <Suspense fallback={<div className="h-36 animate-pulse rounded-2xl bg-muted" />}>
            <ExportLinks />
          </Suspense>
          <p className="text-xs text-muted-foreground">
            Supabase gratis tidak menyimpan backup otomatis. Unduh &ldquo;Semua transaksi&rdquo; tiap akhir bulan
            sebagai cadangan.
          </p>
        </section>

        <form action={logout}>
          <Button type="submit" variant="outline" className="h-11 w-full">Keluar</Button>
        </form>
      </div>
    </>
  );
}

async function Profile() {
  const [profile, today] = await Promise.all([getProfile(), getToday()]);
  return <ProfileForm displayName={profile.displayName} monthStartDay={profile.monthStartDay} today={today} />;
}

async function ExportLinks() {
  const [profile, today] = await Promise.all([getProfile(), getToday()]);
  const period = currentPeriod(profile.monthStartDay, today);
  const items = [
    { href: `/api/export?scope=${period}&format=xlsx`, label: `Periode ini (${formatPeriodLabel(period, profile.monthStartDay)})`, hint: "Excel" },
    { href: "/api/export?scope=all&format=xlsx", label: "Semua transaksi", hint: "Excel" },
    { href: "/api/export?scope=all&format=csv", label: "Semua transaksi", hint: "CSV" },
  ];
  return (
    <ul className="divide-y overflow-hidden rounded-2xl border">
      {items.map((it) => (
        <li key={it.href}>
          {/* <a> biasa (bukan <Link>): file unduhan, tidak perlu prefetch */}
          <a href={it.href} download className={linkRow}>
            <span className="flex items-center gap-3">
              <Download className="size-4 text-muted-foreground" aria-hidden />
              {it.label}
            </span>
            <span className="text-xs text-muted-foreground">{it.hint}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
