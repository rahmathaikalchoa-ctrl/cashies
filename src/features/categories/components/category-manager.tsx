"use client";

import { ArchiveArrowUp, Lock, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ColorPicker, IconPicker } from "@/components/pickers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CATEGORY_ICON_CHOICES, EntityIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import type { Category, CategoryKind } from "@/types/domain";
import { deleteCategory, setCategoryArchived, upsertCategory } from "../actions";

const KIND_LABEL: Record<CategoryKind, string> = { expense: "Pengeluaran", income: "Pemasukan" };

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [kind, setKind] = useState<CategoryKind>("expense");
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const ofKind = categories.filter((c) => c.kind === kind);
  const active = ofKind.filter((c) => !c.isArchived);
  const archived = ofKind.filter((c) => c.isArchived);

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label="Jenis kategori" className="grid grid-cols-2 rounded-full bg-muted p-1 md:max-w-sm">
        {(Object.keys(KIND_LABEL) as CategoryKind[]).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={kind === k}
            onClick={() => setKind(k)}
            className={cn("min-h-10 rounded-full text-sm font-medium", kind === k ? "bg-background shadow-sm" : "text-muted-foreground")}
          >
            {KIND_LABEL[k]}
          </button>
        ))}
      </div>

      <ul className="divide-y rounded-2xl border md:grid md:grid-cols-2 md:gap-3 md:divide-y-0 md:rounded-none md:border-0 xl:grid-cols-3">
        {active.map((c) => (
          <li key={c.id} className="md:overflow-hidden md:rounded-2xl md:border">
            {c.isSystem ? (
              <div className="flex min-h-14 items-center gap-3 px-4 py-2 text-muted-foreground">
                <EntityIcon icon={c.icon} color={c.color} />
                <span className="flex-1 text-sm">{c.name}</span>
                <Lock className="size-4" aria-label="Kategori sistem" />
              </div>
            ) : (
              <button type="button" onClick={() => setEditing(c)} className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left hover:bg-muted/50">
                <EntityIcon icon={c.icon} color={c.color} />
                <span className="flex-1 text-sm">{c.name}</span>
              </button>
            )}
          </li>
        ))}
      </ul>

      <Button variant="outline" className="h-11 md:w-fit md:px-6" onClick={() => setEditing("new")}>
        <Plus className="size-4" aria-hidden /> Tambah kategori {KIND_LABEL[kind].toLowerCase()}
      </Button>

      {archived.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-medium text-muted-foreground">Diarsipkan</h2>
          <ul className="divide-y rounded-2xl border">
            {archived.map((c) => (
              <li key={c.id} className="flex items-center gap-3 px-4 py-2 opacity-70">
                <EntityIcon icon={c.icon} color={c.color} size="sm" />
                <span className="flex-1 text-sm">{c.name}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-11"
                  aria-label={`Pulihkan ${c.name}`}
                  disabled={pending}
                  onClick={() =>
                    startTransition(async () => {
                      const res = await setCategoryArchived(c.id, false);
                      if (!res.ok) window.alert(res.error);
                      else router.refresh();
                    })
                  }
                >
                  <ArchiveArrowUp className="size-4.5" aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent side="bottom" className="mx-auto max-h-[90dvh] max-w-md overflow-y-auto rounded-t-2xl">
          {editing !== null && (
            <CategoryForm
              key={editing === "new" ? `new-${kind}` : editing.id}
              category={editing === "new" ? null : editing}
              kind={kind}
              onDone={() => setEditing(null)}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function CategoryForm({ category, kind, onDone }: { category: Category | null; kind: CategoryKind; onDone: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(category?.name ?? "");
  const [icon, setIcon] = useState<string | null>(category?.icon ?? "circle-ellipsis");
  const [color, setColor] = useState<string | null>(category?.color ?? "#257de0");
  const [error, setError] = useState<string | null>(null);
  const k = category?.kind ?? kind;

  function run(action: () => Promise<{ ok: boolean; error?: string }>) {
    setError(null);
    startTransition(async () => {
      const res = await action();
      if (!res.ok) return setError(res.error ?? "Gagal");
      router.refresh();
      onDone();
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          const res = await upsertCategory({ id: category?.id, name, kind: k, icon, color });
          return res.ok ? res : { ok: false, error: res.fieldErrors?.name?.[0] ?? res.error };
        });
      }}
      className="flex flex-col gap-5 p-4 pt-0"
    >
      <SheetHeader className="px-0">
        <SheetTitle>{category ? "Ubah kategori" : `Kategori ${KIND_LABEL[k].toLowerCase()} baru`}</SheetTitle>
      </SheetHeader>

      <div className="flex items-center gap-3">
        <EntityIcon icon={icon} color={color} size="lg" />
        <div className="flex flex-1 flex-col gap-2">
          <Label htmlFor="cat-name">Nama</Label>
          <Input id="cat-name" value={name} maxLength={50} onChange={(e) => setName(e.target.value)} className="h-11" />
        </div>
      </div>

      <IconPicker value={icon} onChange={setIcon} choices={CATEGORY_ICON_CHOICES} color={color} />
      <ColorPicker value={color} onChange={setColor} />

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      <Button type="submit" className="h-12" disabled={pending}>
        {pending ? "Menyimpan…" : "Simpan"}
      </Button>
      {category && (
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="ghost" className="h-11" disabled={pending} onClick={() => run(() => setCategoryArchived(category.id, true))}>
            Arsipkan
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="h-11 text-destructive"
            disabled={pending}
            onClick={() => window.confirm(`Hapus kategori ${category.name}?`) && run(() => deleteCategory(category.id))}
          >
            Hapus
          </Button>
        </div>
      )}
    </form>
  );
}
