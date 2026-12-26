import "server-only";
import { getPeriodRange, todayJakarta, type ISODate, type Period } from "@/lib/period";
import type { Category, Transaction, Wallet } from "@/types/domain";
import type { MonthlySummary } from "@/types/database";

/**
 * Data contoh untuk mode demo (read-only). Tanggal dihitung relatif terhadap hari ini (WIB).
 * Bentuknya sama dengan data dari Supabase supaya UI tidak perlu tahu sedang demo.
 */

const CATEGORIES: Category[] = [
  { id: "makan", name: "Makan", kind: "expense", icon: "utensils", color: "#f47230", isArchived: false, isSystem: false },
  { id: "transport", name: "Transport", kind: "expense", icon: "bus", color: "#257de0", isArchived: false, isSystem: false },
  { id: "kos", name: "Kos/Rumah", kind: "expense", icon: "house", color: "#6a4ce2", isArchived: false, isSystem: false },
  { id: "kuliah", name: "Kuliah", kind: "expense", icon: "graduation-cap", color: "#00b894", isArchived: false, isSystem: false },
  { id: "hiburan", name: "Hiburan", kind: "expense", icon: "gamepad-2", color: "#ee7fac", isArchived: false, isSystem: false },
  { id: "tagihan", name: "Tagihan", kind: "expense", icon: "receipt", color: "#ec4647", isArchived: false, isSystem: false },
  { id: "lain-out", name: "Lainnya", kind: "expense", icon: "circle-ellipsis", color: "#64748b", isArchived: false, isSystem: false },
  { id: "gaji", name: "Gaji", kind: "income", icon: "briefcase", color: "#008a17", isArchived: false, isSystem: false },
  { id: "freelance", name: "Freelance", kind: "income", icon: "laptop", color: "#f2a600", isArchived: false, isSystem: false },
  { id: "lain-in", name: "Lainnya", kind: "income", icon: "circle-ellipsis", color: "#64748b", isArchived: false, isSystem: false },
  { id: "adj-in", name: "Penyesuaian Saldo", kind: "income", icon: "scale", color: "#94a3b8", isArchived: false, isSystem: true },
  { id: "adj-out", name: "Penyesuaian Saldo", kind: "expense", icon: "scale", color: "#94a3b8", isArchived: false, isSystem: true },
];

const WALLETS: Omit<Wallet, "balance">[] = [
  { id: "tunai", name: "Tunai", type: "cash", initialBalance: 200_000, icon: "wallet", color: "#008a17", isArchived: false },
  { id: "bca", name: "BCA", type: "bank", initialBalance: 1_500_000, icon: "landmark", color: "#257de0", isArchived: false },
  { id: "gopay", name: "GoPay", type: "ewallet", initialBalance: 100_000, icon: "smartphone", color: "#00b894", isArchived: false },
];

type Seed = Omit<Transaction, "id" | "occurredAt" | "createdAt" | "toWalletId" | "categoryId" | "note"> & {
  daysAgo: number;
  toWalletId?: string;
  categoryId?: string;
  note: string;
};

const SEEDS: Seed[] = [
  { type: "income", amount: 4_500_000, walletId: "bca", categoryId: "gaji", daysAgo: 0, note: "Gaji" },
  { type: "expense", amount: 25_000, walletId: "gopay", categoryId: "makan", daysAgo: 0, note: "Makan siang" },
  { type: "expense", amount: 18_000, walletId: "gopay", categoryId: "transport", daysAgo: 1, note: "Ojek ke kampus" },
  { type: "transfer", amount: 300_000, walletId: "bca", toWalletId: "tunai", daysAgo: 1, note: "Tarik tunai" },
  { type: "expense", amount: 1_200_000, walletId: "bca", categoryId: "kos", daysAgo: 2, note: "Kos bulan ini" },
  { type: "expense", amount: 60_000, walletId: "tunai", categoryId: "hiburan", daysAgo: 3, note: "Nonton" },
  { type: "income", amount: 750_000, walletId: "bca", categoryId: "freelance", daysAgo: 4, note: "Desain logo" },
  { type: "expense", amount: 150_000, walletId: "bca", categoryId: "tagihan", daysAgo: 5, note: "Internet" },
  { type: "expense", amount: 32_000, walletId: "tunai", categoryId: "makan", daysAgo: 6, note: "Nasi padang" },
  { type: "expense", amount: 250_000, walletId: "bca", categoryId: "kuliah", daysAgo: 8, note: "Buku" },
  { type: "income", amount: 4_500_000, walletId: "bca", categoryId: "gaji", daysAgo: 31, note: "Gaji" },
  { type: "expense", amount: 1_200_000, walletId: "bca", categoryId: "kos", daysAgo: 33, note: "Kos" },
  { type: "expense", amount: 420_000, walletId: "gopay", categoryId: "makan", daysAgo: 38, note: "Makan seminggu" },
  { type: "expense", amount: 95_000, walletId: "gopay", categoryId: "transport", daysAgo: 40, note: "Bensin" },
  { type: "expense", amount: 300_000, walletId: "tunai", categoryId: "hiburan", daysAgo: 45, note: "Konser" },
];

function daysAgoToDate(daysAgo: number): ISODate {
  const [y, m, d] = todayJakarta(new Date()).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d - daysAgo)).toISOString().slice(0, 10);
}

export function demoCategories(): Category[] {
  return CATEGORIES;
}

export function demoTransactions(): Transaction[] {
  return SEEDS.map((s, i) => ({
    id: `demo-${i}`,
    type: s.type,
    amount: s.amount,
    walletId: s.walletId,
    toWalletId: s.toWalletId ?? null,
    categoryId: s.categoryId ?? null,
    occurredAt: daysAgoToDate(s.daysAgo),
    note: s.note,
    createdAt: new Date(Date.now() - s.daysAgo * 86_400_000 - i * 60_000).toISOString(),
  })).sort((a, b) => b.occurredAt.localeCompare(a.occurredAt) || b.createdAt.localeCompare(a.createdAt));
}

export function demoWallets(): Wallet[] {
  const txs = demoTransactions();
  return WALLETS.map((w) => {
    let balance = w.initialBalance;
    for (const t of txs) {
      if (t.walletId === w.id) balance += t.type === "income" ? t.amount : -t.amount;
      if (t.type === "transfer" && t.toWalletId === w.id) balance += t.amount;
    }
    return { ...w, balance };
  });
}

export function demoMonthlySummary(period: Period, monthStartDay: number): MonthlySummary {
  const { start, end } = getPeriodRange(period, monthStartDay);
  const system = new Set(CATEGORIES.filter((c) => c.isSystem).map((c) => c.id));
  const inRange = demoTransactions().filter(
    (t) => t.type !== "transfer" && !system.has(t.categoryId ?? "") && t.occurredAt >= start && t.occurredAt <= end,
  );

  const income = inRange.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = inRange.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  const byCat = new Map<string, number>();
  for (const t of inRange) if (t.type === "expense") byCat.set(t.categoryId!, (byCat.get(t.categoryId!) ?? 0) + t.amount);

  const daily = new Map<string, { income: number; expense: number }>();
  for (const t of inRange) {
    const row = daily.get(t.occurredAt) ?? { income: 0, expense: 0 };
    if (t.type === "income") row.income += t.amount;
    else row.expense += t.amount;
    daily.set(t.occurredAt, row);
  }

  return {
    income,
    expense,
    net: income - expense,
    byCategory: [...byCat.entries()]
      .map(([id, total]) => {
        const c = CATEGORIES.find((x) => x.id === id)!;
        return { categoryId: id, name: c.name, icon: c.icon, color: c.color, total };
      })
      .sort((a, b) => b.total - a.total),
    daily: [...daily.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, v]) => ({ date, ...v })),
  };
}

export function demoBudgets(): { categoryId: string; amount: number }[] {
  return [
    { categoryId: "kos", amount: 1_200_000 },
    { categoryId: "makan", amount: 600_000 },
    { categoryId: "transport", amount: 150_000 },
    { categoryId: "hiburan", amount: 50_000 },
  ];
}
