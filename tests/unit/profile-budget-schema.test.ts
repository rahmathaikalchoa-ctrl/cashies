import { describe, expect, it } from "vitest";
import { budgetSchema } from "@/features/budgets/schema";
import { profileSchema } from "@/features/profile/schema";

describe("profileSchema", () => {
  it("nama kosong → null, awal bulan 1–28", () => {
    expect(profileSchema.parse({ displayName: "  ", monthStartDay: 25 })).toEqual({ displayName: null, monthStartDay: 25 });
  });
  it.each([0, 29, 31, 2.5])("awal bulan %s ditolak", (d) => {
    expect(profileSchema.safeParse({ displayName: "A", monthStartDay: d }).success).toBe(false);
  });
});

describe("budgetSchema", () => {
  it.each([0, -1000, 1.5, Number.NaN])("nominal %s ditolak", (amount) => {
    expect(budgetSchema.safeParse({ categoryId: "c1", amount }).success).toBe(false);
  });
  it("nominal positif diterima", () => {
    expect(budgetSchema.parse({ categoryId: "c1", amount: 600_000 })).toEqual({ categoryId: "c1", amount: 600_000 });
  });
});
