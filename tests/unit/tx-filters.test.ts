import { describe, expect, it } from "vitest";
import { filterHref, ilikeOrValue, parseFilters, searchOrFilter } from "@/features/transactions/filters";

const known = { walletIds: new Set(["w1"]), categoryIds: new Set(["c1"]) };

describe("parseFilters", () => {
  it("nilai valid dibaca", () => {
    expect(parseFilters({ type: "expense", cat: "c1", wallet: "w1", q: "  kopi  ", n: "200" }, known)).toEqual({
      type: "expense", categoryId: "c1", walletId: "w1", q: "kopi", limit: 200,
    });
  });
  it("nilai tidak dikenal diabaikan, limit dibulatkan & dibatasi", () => {
    const f = parseFilters({ type: "hack", cat: "c-lain", wallet: ["w1", "w2"], n: "150" }, known);
    expect(f).toMatchObject({ type: null, categoryId: null, walletId: "w1", limit: 200 });
    expect(parseFilters({ n: "999999" }, known).limit).toBe(2000);
    expect(parseFilters({ n: "-5" }, known).limit).toBe(100);
    expect(parseFilters({ q: "x".repeat(500) }, known).q.length).toBe(60);
  });
});

describe("ilikeOrValue", () => {
  it("kata biasa", () => expect(ilikeOrValue("kopi")).toBe('"%kopi%"'));
  it("wildcard LIKE di-escape, lalu backslash di-escape lagi untuk kutip PostgREST", () => {
    // 50% → LIKE: 50\%  → dalam kutip PostgREST: 50\\%
    expect(ilikeOrValue("50%")).toBe('"%50\\\\%%"');
    expect(ilikeOrValue("a_b")).toBe('"%a\\\\_b%"');
  });
  it("karakter sintaks filter aman di dalam kutip", () => {
    expect(ilikeOrValue('nasi, ayam (2).x:"y"')).toBe('"%nasi, ayam (2).x:\\"y\\"%"');
  });
  it("* PostgREST tidak bisa di-escape → jadi spasi", () => expect(ilikeOrValue("a*b")).toBe('"%a b%"'));
});

describe("searchOrFilter", () => {
  it("catatan ATAU kategori", () => {
    expect(searchOrFilter("kopi", ["c1", "c2"])).toBe('note.ilike."%kopi%",category_id.in.(c1,c2)');
    expect(searchOrFilter("kopi", [])).toBe('note.ilike."%kopi%"');
  });
  it("id aneh dibuang", () => expect(searchOrFilter("x", ["c1", "a),b.eq.1"])).toBe('note.ilike."%x%",category_id.in.(c1)'));
});

describe("filterHref", () => {
  it("mengubah sebagian, menghapus yang kosong", () => {
    expect(filterHref({ p: "2026-12", type: "expense" }, { type: null, q: "kopi" })).toBe("/transaksi?p=2026-12&q=kopi");
    expect(filterHref({}, {})).toBe("/transaksi");
  });
});
