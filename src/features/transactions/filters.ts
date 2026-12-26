import type { TxType } from "@/types/domain";

/** Filter riwayat dari URL: ?type=&cat=&wallet=&q=&n= (n = jumlah yang ditampilkan). */
export type TxFilters = {
  type: TxType | null;
  categoryId: string | null;
  walletId: string | null;
  q: string;
  limit: number;
};

export const PAGE_SIZE = 100;
export const MAX_LIMIT = 2000;
export const MAX_QUERY = 60;

const TYPES: TxType[] = ["expense", "income", "transfer"];

function first(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

/** Baca & validasi filter. Id kategori/dompet yang tidak dikenal diabaikan. */
export function parseFilters(
  params: Record<string, string | string[] | undefined>,
  known: { walletIds: Set<string>; categoryIds: Set<string> },
): TxFilters {
  const type = first(params.type);
  const cat = first(params.cat);
  const wallet = first(params.wallet);
  const n = Number(first(params.n));
  return {
    type: TYPES.includes(type as TxType) ? (type as TxType) : null,
    categoryId: cat && known.categoryIds.has(cat) ? cat : null,
    walletId: wallet && known.walletIds.has(wallet) ? wallet : null,
    q: (first(params.q) ?? "").trim().slice(0, MAX_QUERY),
    limit: Number.isInteger(n) && n > 0 ? Math.min(Math.ceil(n / PAGE_SIZE) * PAGE_SIZE, MAX_LIMIT) : PAGE_SIZE,
  };
}

export function hasActiveFilters(f: TxFilters): boolean {
  return Boolean(f.type || f.categoryId || f.walletId || f.q);
}

/**
 * Pola ILIKE untuk dipakai di dalam filter `or` PostgREST.
 * 1) Escape wildcard LIKE (% _ \) supaya dicari sebagai huruf biasa.
 *    "*" adalah wildcard PostgREST yang tidak bisa di-escape, jadi diganti spasi.
 * 2) Bungkus dengan kutip ganda (escape " dan \) supaya koma, titik, titik dua, dan kurung
 *    di kata kunci tidak dibaca sebagai sintaks filter.
 */
export function ilikeOrValue(q: string): string {
  const like = q.replace(/\*/g, " ").replace(/[\\%_]/g, (c) => `\\${c}`);
  const pattern = `%${like}%`;
  return `"${pattern.replace(/["\\]/g, (c) => `\\${c}`)}"`;
}

/** Filter `or` pencarian: catatan cocok, ATAU kategorinya bernama cocok. */
export function searchOrFilter(q: string, matchingCategoryIds: string[]): string {
  const parts = [`note.ilike.${ilikeOrValue(q)}`];
  const ids = matchingCategoryIds.filter((id) => /^[0-9a-z-]+$/i.test(id));
  if (ids.length) parts.push(`category_id.in.(${ids.join(",")})`);
  return parts.join(",");
}

/** URL riwayat dengan filter diubah sebagian (nilai null/"" menghapus parameter). */
export function filterHref(
  base: Record<string, string | undefined>,
  changes: Record<string, string | null | undefined>,
): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...base, ...changes })) if (v) params.set(k, v);
  const s = params.toString();
  return s ? `/transaksi?${s}` : "/transaksi";
}
