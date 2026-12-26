/** Status anggaran (PRD: kuning ≥ 80%, merah ≥ 100%). Selalu ditampilkan dengan ikon + label, bukan warna saja. */

export type BudgetLevel = "ok" | "warning" | "over";

export const WARNING_RATIO = 0.8;

export type BudgetStatus = {
  /** Persen terpakai, dibulatkan ke bawah (mis. 79,9% → 79). */
  percent: number;
  level: BudgetLevel;
  /** Sisa anggaran; negatif bila sudah lewat. */
  remaining: number;
  /** Lebar bar 0–100 (dibatasi 100 walau sudah lewat). */
  fill: number;
  /** Label status: Aman / Hampir habis / Habis (tepat 100%) / Terlewati. */
  label: string;
};

export function budgetStatus(spent: number, amount: number): BudgetStatus {
  const ratio = amount > 0 ? spent / amount : 0;
  return {
    // Hitung dengan bilangan bulat: (115000 / 100000) * 100 = 114.99999999999999 di floating point
    percent: amount > 0 ? Math.floor((spent * 100) / amount) : 0,
    level: ratio >= 1 ? "over" : ratio >= WARNING_RATIO ? "warning" : "ok",
    remaining: amount - spent,
    fill: Math.min(100, Math.max(0, ratio * 100)),
    label: ratio >= 1 ? (spent === amount ? "Habis" : LEVEL_LABEL.over) : LEVEL_LABEL[ratio >= WARNING_RATIO ? "warning" : "ok"],
  };
}

export const LEVEL_LABEL: Record<BudgetLevel, string> = {
  ok: "Aman",
  warning: "Hampir habis",
  over: "Terlewati",
};
