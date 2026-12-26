import type { Tables } from "@/types/database";
import type { Category, Transaction } from "@/types/domain";

export function toCategory(r: Tables<"categories">): Category {
  return {
    id: r.id,
    name: r.name,
    kind: r.kind,
    icon: r.icon,
    color: r.color,
    isArchived: r.is_archived,
    isSystem: r.is_system,
  };
}

export function toTransaction(r: Tables<"transactions">): Transaction {
  return {
    id: r.id,
    type: r.type,
    amount: Number(r.amount),
    walletId: r.wallet_id,
    toWalletId: r.to_wallet_id,
    categoryId: r.category_id,
    occurredAt: r.occurred_at,
    note: r.note,
    createdAt: r.created_at,
  };
}
