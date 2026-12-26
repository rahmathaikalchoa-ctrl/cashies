"use client";

import { ArchiveArrowUp, Plus, Scale } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AmountInput } from "@/components/amount-input";
import { ColorPicker, IconPicker } from "@/components/pickers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { EntityIcon, WALLET_ICON_CHOICES } from "@/lib/icons";
import { formatRupiah } from "@/lib/money";
import { cn } from "@/lib/utils";
import { WALLET_TYPE_LABEL, type Wallet, type WalletType } from "@/types/domain";
import { adjustWalletBalance, setWalletArchived, upsertWallet } from "../actions";

type Mode = { kind: "edit"; wallet: Wallet | null } | { kind: "adjust"; wallet: Wallet } | null;

export function WalletManager({ wallets, today }: { wallets: Wallet[]; today: string }) {
  const [mode, setMode] = useState<Mode>(null);
  const active = wallets.filter((w) => !w.isArchived);
  const archived = wallets.filter((w) => w.isArchived);
  const total = active.reduce((s, w) => s + w.balance, 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl bg-primary p-4 text-primary-foreground md:p-6">
        <p className="text-sm opacity-80">Total saldo</p>
        <p className="text-2xl font-bold tabular-nums lg:text-3xl">{formatRupiah(total)}</p>
      </div>

      <ul className="divide-y rounded-2xl border md:grid md:grid-cols-2 md:gap-3 md:divide-y-0 md:rounded-none md:border-0 xl:grid-cols-3">
        {active.map((w) => (
          <li key={w.id} className="flex items-center gap-3 px-4 py-2 md:rounded-2xl md:border md:py-3">
            <button
              type="button"
              onClick={() => setMode({ kind: "edit", wallet: w })}
              className="flex min-h-12 flex-1 items-center gap-3 text-left"
            >
              <EntityIcon icon={w.icon} color={w.color} />
              <span className="flex-1">
                <span className="block text-sm font-medium">{w.name}</span>
                <span className="block text-xs text-muted-foreground">{WALLET_TYPE_LABEL[w.type]}</span>
              </span>
              <span className="text-sm font-semibold tabular-nums">{formatRupiah(w.balance)}</span>
            </button>
            <Button
              variant="ghost"
              size="icon"
              className="size-11"
              aria-label={`Sesuaikan saldo ${w.name}`}
              onClick={() => setMode({ kind: "adjust", wallet: w })}
            >
              <Scale className="size-4.5" aria-hidden />
            </Button>
          </li>
        ))}
      </ul>

      <Button variant="outline" className="h-11 md:w-fit md:px-6" onClick={() => setMode({ kind: "edit", wallet: null })}>
        <Plus className="size-4" aria-hidden /> Tambah dompet
      </Button>

      {archived.length > 0 && <ArchivedWallets wallets={archived} />}

      <Sheet open={mode !== null} onOpenChange={(open) => !open && setMode(null)}>
        <SheetContent side="bottom" className="mx-auto max-h-[90dvh] max-w-md overflow-y-auto rounded-t-2xl">
          {mode?.kind === "edit" && (
            <WalletForm key={mode.wallet?.id ?? "new"} wallet={mode.wallet} onDone={() => setMode(null)} />
          )}
          {mode?.kind === "adjust" && (
            <AdjustForm key={mode.wallet.id} wallet={mode.wallet} today={today} onDone={() => setMode(null)} />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function ArchivedWallets({ wallets }: { wallets: Wallet[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <section>
      <h2 className="mb-2 text-sm font-medium text-muted-foreground">Diarsipkan</h2>
      <ul className="divide-y rounded-2xl border">
        {wallets.map((w) => (
          <li key={w.id} className="flex items-center gap-3 px-4 py-2 opacity-70">
            <EntityIcon icon={w.icon} color={w.color} size="sm" />
            <span className="flex-1 text-sm">{w.name}</span>
            <span className="text-sm tabular-nums">{formatRupiah(w.balance)}</span>
            <Button
              variant="ghost"
              size="icon"
              className="size-11"
              aria-label={`Pulihkan ${w.name}`}
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const res = await setWalletArchived(w.id, false);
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
  );
}

function WalletForm({ wallet, onDone }: { wallet: Wallet | null; onDone: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(wallet?.name ?? "");
  const [type, setType] = useState<WalletType>(wallet?.type ?? "cash");
  const [initialBalance, setInitialBalance] = useState<number | null>(wallet?.initialBalance ?? 0);
  const [icon, setIcon] = useState<string | null>(wallet?.icon ?? "wallet");
  const [color, setColor] = useState<string | null>(wallet?.color ?? "#257de0");
  const [error, setError] = useState<string | null>(null);

  function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await upsertWallet({ id: wallet?.id, name, type, initialBalance: initialBalance ?? 0, icon, color });
      if (!res.ok) return setError(res.fieldErrors?.name?.[0] ?? res.error);
      router.refresh();
      onDone();
    });
  }

  function archive() {
    if (!wallet || !window.confirm(`Arsipkan dompet ${wallet.name}? Riwayat transaksinya tetap tersimpan.`)) return;
    startTransition(async () => {
      const res = await setWalletArchived(wallet.id, true);
      if (!res.ok) return setError(res.error);
      router.refresh();
      onDone();
    });
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-5 p-4 pt-0">
      <SheetHeader className="px-0">
        <SheetTitle>{wallet ? "Ubah dompet" : "Tambah dompet"}</SheetTitle>
      </SheetHeader>

      <div className="flex flex-col gap-2">
        <Label htmlFor="wallet-name">Nama</Label>
        <Input id="wallet-name" value={name} maxLength={50} onChange={(e) => setName(e.target.value)} className="h-11" placeholder="mis. BCA, GoPay" />
      </div>

      <fieldset>
        <legend className="mb-2 text-sm text-muted-foreground">Jenis</legend>
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(WALLET_TYPE_LABEL) as WalletType[]).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={type === t}
              onClick={() => setType(t)}
              className={cn("min-h-11 rounded-xl border text-sm", type === t ? "border-foreground bg-muted font-medium" : "hover:bg-muted")}
            >
              {WALLET_TYPE_LABEL[t]}
            </button>
          ))}
        </div>
      </fieldset>

      <AmountInput
        label="Saldo awal"
        value={initialBalance}
        onChange={setInitialBalance}
        allowNegative
      />
      {wallet && (
        <p className="-mt-3 text-xs text-muted-foreground">
          Mengubah saldo awal menggeser saldo sekarang. Untuk mencocokkan dengan saldo nyata, pakai &ldquo;Sesuaikan saldo&rdquo;.
        </p>
      )}

      <IconPicker value={icon} onChange={setIcon} choices={WALLET_ICON_CHOICES} color={color} />
      <ColorPicker value={color} onChange={setColor} />

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      <Button type="submit" className="h-12" disabled={pending}>
        {pending ? "Menyimpan…" : "Simpan"}
      </Button>
      {wallet && (
        <Button type="button" variant="ghost" className="h-11 text-destructive" onClick={archive} disabled={pending}>
          Arsipkan dompet
        </Button>
      )}
    </form>
  );
}

function AdjustForm({ wallet, today, onDone }: { wallet: Wallet; today: string; onDone: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [target, setTarget] = useState<number | null>(wallet.balance);
  const [error, setError] = useState<string | null>(null);
  const diff = (target ?? 0) - wallet.balance;

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (target === null) return setError("Isi saldo nyata");
    startTransition(async () => {
      const res = await adjustWalletBalance({ walletId: wallet.id, targetBalance: target, occurredAt: today });
      if (!res.ok) return setError(res.error);
      router.refresh();
      onDone();
    });
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-5 p-4 pt-0">
      <SheetHeader className="px-0">
        <SheetTitle>Sesuaikan saldo {wallet.name}</SheetTitle>
      </SheetHeader>
      <p className="text-sm text-muted-foreground">
        Saldo di app: <strong className="text-foreground tabular-nums">{formatRupiah(wallet.balance)}</strong>. Isi saldo
        yang sebenarnya; selisihnya dicatat sebagai transaksi &ldquo;Penyesuaian Saldo&rdquo; yang tidak dihitung sebagai
        pemasukan/pengeluaran.
      </p>
      <AmountInput label="Saldo nyata" value={target} onChange={setTarget} allowNegative autoFocus />
      <p className="text-sm" aria-live="polite">
        Selisih: <strong className="tabular-nums">{formatRupiah(diff, { sign: true })}</strong>
      </p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="h-12" disabled={pending || diff === 0}>
        {pending ? "Menyimpan…" : diff === 0 ? "Saldo sudah cocok" : "Simpan penyesuaian"}
      </Button>
    </form>
  );
}
