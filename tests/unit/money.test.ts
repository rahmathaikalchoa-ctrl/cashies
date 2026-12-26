import { describe, expect, it } from "vitest";
import { formatRupiah, parseRupiah, signedAmount } from "@/lib/money";

describe("formatRupiah", () => {
  it("memakai pemisah titik tanpa spasi", () => {
    expect(formatRupiah(1250000)).toBe("Rp1.250.000");
    expect(formatRupiah(0)).toBe("Rp0");
    expect(formatRupiah(999)).toBe("Rp999");
    expect(formatRupiah(1000)).toBe("Rp1.000");
  });

  it("menangani angka negatif", () => {
    expect(formatRupiah(-25000)).toBe("-Rp25.000");
  });

  it("menampilkan tanda bila diminta", () => {
    expect(formatRupiah(25000, { sign: true })).toBe("+Rp25.000");
    expect(formatRupiah(-25000, { sign: true })).toBe("−Rp25.000");
    expect(formatRupiah(0, { sign: true })).toBe("Rp0");
  });

  it("menerima bigint", () => {
    expect(formatRupiah(12345678901n)).toBe("Rp12.345.678.901");
  });
});

describe("parseRupiah", () => {
  it.each([
    ["25000", 25000],
    ["25.000", 25000],
    ["1.250.000", 1250000],
    ["Rp1.250.000", 1250000],
    ["rp 1.250.000", 1250000],
    ["25,000", 25000],
    ["25rb", 25000],
    ["25 rb", 25000],
    ["25ribu", 25000],
    ["25k", 25000],
    ["25K", 25000],
    ["1,5jt", 1500000],
    ["1.5jt", 1500000],
    ["2 juta", 2000000],
    ["1,25jt", 1250000],
    ["2,5rb", 2500],
    ["1250,50", 1251],
  ])("%s → %i", (input, expected) => {
    expect(parseRupiah(input)).toBe(expected);
  });

  it.each(["", "   ", "abc", "rb", "1.2.3jt", "-5000", "12x"])("menolak %j", (input) => {
    expect(parseRupiah(input)).toBeNull();
  });
});

describe("signedAmount", () => {
  it("memberi tanda sesuai tipe", () => {
    expect(signedAmount("income", 5000)).toBe(5000);
    expect(signedAmount("expense", 5000)).toBe(-5000);
    expect(signedAmount("transfer", 5000)).toBe(0);
  });
});
