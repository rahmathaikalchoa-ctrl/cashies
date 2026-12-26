/** Tipe domain yang dipakai UI (camelCase), terlepas dari bentuk baris database. */

export type TxType = "income" | "expense" | "transfer";
export type CategoryKind = "income" | "expense";
export type WalletType = "cash" | "bank" | "ewallet";

export type Wallet = {
  id: string;
  name: string;
  type: WalletType;
  icon: string | null;
  color: string | null;
  isArchived: boolean;
  initialBalance: number;
  balance: number;
};

export type Category = {
  id: string;
  name: string;
  kind: CategoryKind;
  icon: string | null;
  color: string | null;
  isArchived: boolean;
  isSystem: boolean;
};

export type Transaction = {
  id: string;
  type: TxType;
  amount: number;
  walletId: string;
  toWalletId: string | null;
  categoryId: string | null;
  occurredAt: string; // YYYY-MM-DD
  note: string | null;
  createdAt: string;
};

export const WALLET_TYPE_LABEL: Record<WalletType, string> = {
  cash: "Tunai",
  bank: "Bank",
  ewallet: "E-wallet",
};

/** Hasil RPC get_monthly_summary (jsonb). Disimpan di sini, bukan di database.ts yang di-generate ulang oleh `npm run db:types`. */
export type MonthlySummary = {
  income: number;
  expense: number;
  net: number;
  byCategory: { categoryId: string; name: string; icon: string | null; color: string | null; total: number }[];
  daily: { date: string; income: number; expense: number }[];
};
