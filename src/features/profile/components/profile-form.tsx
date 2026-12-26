"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { currentPeriod, formatPeriodLabel } from "@/lib/period";
import { updateProfile } from "../actions";

const DAYS = Array.from({ length: 28 }, (_, i) => i + 1);

export function ProfileForm({
  displayName,
  monthStartDay,
  today,
}: {
  displayName: string | null;
  monthStartDay: number;
  today: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(displayName ?? "");
  const [day, setDay] = useState(monthStartDay);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const preview = formatPeriodLabel(currentPeriod(day, today), day);
  const dirty = name.trim() !== (displayName ?? "") || day !== monthStartDay;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setMessage(null);
        startTransition(async () => {
          const res = await updateProfile({ displayName: name, monthStartDay: day });
          if (!res.ok) {
            const fe = res.fieldErrors;
            return setMessage({ ok: false, text: fe?.displayName?.[0] ?? fe?.monthStartDay?.[0] ?? res.error });
          }
          setMessage({ ok: true, text: "Tersimpan." });
          router.refresh();
        });
      }}
      className="flex flex-col gap-4 rounded-2xl border p-4"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="display-name">Nama tampilan</Label>
        <Input id="display-name" value={name} maxLength={50} onChange={(e) => setName(e.target.value)} className="h-11" />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="month-start">Awal bulan (tanggal gajian)</Label>
        <select
          id="month-start"
          value={day}
          onChange={(e) => setDay(Number(e.target.value))}
          className="h-11 rounded-lg border bg-background px-3 text-sm"
          aria-describedby="month-start-hint"
        >
          {DAYS.map((d) => (
            <option key={d} value={d}>
              Tanggal {d}
              {d === 1 ? " (awal kalender)" : ""}
            </option>
          ))}
        </select>
        <p id="month-start-hint" className="text-xs text-muted-foreground">
          Periode berjalan: <strong className="text-foreground">{preview}</strong>. Dashboard, riwayat, dan anggaran
          dihitung per periode ini. Data transaksi tidak berubah.
        </p>
      </div>

      {message && (
        <p role={message.ok ? "status" : "alert"} className={message.ok ? "text-sm text-emerald-700" : "text-sm text-destructive"}>
          {message.text}
        </p>
      )}
      <Button type="submit" className="h-11" disabled={pending || !dirty}>
        {pending ? "Menyimpan…" : "Simpan pengaturan"}
      </Button>
    </form>
  );
}
