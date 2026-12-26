import { describe, expect, it } from "vitest";
import { safeReturnTo } from "@/lib/safe-return";

describe("safeReturnTo", () => {
  it("menerima path internal", () => {
    expect(safeReturnTo("/transaksi")).toBe("/transaksi");
    expect(safeReturnTo("/transaksi?p=2026-11")).toBe("/transaksi?p=2026-11");
  });

  it.each([
    ["//evil.com"],
    ["/\\evil.com"],
    ["/\\/evil.com"],
    ["https://evil.com"],
    ["evil.com"],
    ["/\tevil"],
    ["/ /evil.com"],
    [""],
  ])("menolak %j", (value) => {
    expect(safeReturnTo(value)).toBe("/dashboard");
  });

  it("bukan string → fallback", () => {
    expect(safeReturnTo(undefined, "/transaksi")).toBe("/transaksi");
    expect(safeReturnTo(["/a"])).toBe("/dashboard");
  });
});
