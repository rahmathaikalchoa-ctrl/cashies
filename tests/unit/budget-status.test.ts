import { describe, expect, it } from "vitest";
import { budgetStatus } from "@/features/budgets/status";

describe("budgetStatus", () => {
  it.each([
    [0, 100_000, "ok", 0],
    [79_999, 100_000, "ok", 79],
    [80_000, 100_000, "warning", 80],
    [99_999, 100_000, "warning", 99],
    [100_000, 100_000, "over", 100],
    [150_000, 100_000, "over", 150],
    // regresi floating point: 1.15 * 100 = 114.99999999999999
    [115_000, 100_000, "over", 115],
    [57_000, 100_000, "ok", 57],
    [29_000, 100_000, "ok", 29],
  ] as const)("terpakai %i dari %i → %s (%i%%)", (spent, amount, level, percent) => {
    const s = budgetStatus(spent, amount);
    expect(s.level).toBe(level);
    expect(s.percent).toBe(percent);
  });

  it("label: tepat 100% = Habis, lebih dari itu = Terlewati", () => {
    expect(budgetStatus(100_000, 100_000).label).toBe("Habis");
    expect(budgetStatus(100_001, 100_000).label).toBe("Terlewati");
    expect(budgetStatus(85_000, 100_000).label).toBe("Hampir habis");
    expect(budgetStatus(10_000, 100_000).label).toBe("Aman");
  });

  it("sisa negatif & bar dibatasi 100 saat terlewati", () => {
    expect(budgetStatus(150_000, 100_000)).toMatchObject({ remaining: -50_000, fill: 100 });
    expect(budgetStatus(25_000, 100_000)).toMatchObject({ remaining: 75_000, fill: 25 });
  });
});
