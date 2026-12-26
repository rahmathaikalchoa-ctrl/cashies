import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { CategoryManager } from "@/features/categories/components/category-manager";
import { listCategories } from "@/features/categories/queries";

export const metadata: Metadata = { title: "Kategori" };

export default function CategoriesPage() {
  return (
    <>
      <PageHeader title="Kategori" />
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" aria-busy="true" />}>
        <Categories />
      </Suspense>
    </>
  );
}

async function Categories() {
  return <CategoryManager categories={await listCategories()} />;
}
