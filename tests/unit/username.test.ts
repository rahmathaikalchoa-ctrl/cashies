import { describe, expect, it } from "vitest";
import { isValidUsername, toLoginEmail } from "@/lib/username";

describe("username login", () => {
  it("memetakan username ke email internal", () => {
    expect(toLoginEmail("bambites")).toBe("bambites@cashies.local");
    expect(toLoginEmail("  BAMBITES ")).toBe("bambites@cashies.local");
  });
  it("email biasa tidak diubah (selain huruf kecil)", () => {
    expect(toLoginEmail("Nama@Gmail.com")).toBe("nama@gmail.com");
  });
  it("validasi username", () => {
    expect(isValidUsername("bambites")).toBe(true);
    expect(isValidUsername("ab")).toBe(false);
    expect(isValidUsername("bam bi")).toBe(false);
  });
});
