"use client";

import { Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteTransaction } from "../actions";

export function DeleteTransactionButton({ id, returnTo }: { id: string; returnTo: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onDelete() {
    if (!window.confirm("Hapus transaksi ini? Saldo dompet akan dihitung ulang.")) return;
    startTransition(async () => {
      const res = await deleteTransaction(id);
      if (!res.ok) return setError(res.error);
      router.push(returnTo);
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <Button type="button" variant="ghost" className="h-11 text-destructive" onClick={onDelete} disabled={pending}>
        <Trash className="size-4" aria-hidden /> {pending ? "Menghapus…" : "Hapus transaksi"}
      </Button>
      {error && <p role="alert" className="text-center text-sm text-destructive">{error}</p>}
    </div>
  );
}
