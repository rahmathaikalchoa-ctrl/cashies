import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Anggaran" };

export default function Page() {
  return (
    <>
      <PageHeader title="Anggaran" />
      <p className="text-sm text-muted-foreground">Batas per kategori per bulan — dikerjakan di Fase 2 (P1).</p>
    </>
  );
}
