import { afterEach, describe, expect, it, vi } from "vitest";
import { isDemoMode } from "@/lib/demo";

afterEach(() => vi.unstubAllEnvs());

describe("isDemoMode", () => {
  it("aktif di laptop bila DEMO_MODE=true", () => {
    vi.stubEnv("DEMO_MODE", "true");
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("VERCEL_ENV", "");
    expect(isDemoMode()).toBe(true);
  });

  it.each(["production", "preview", "development"])("selalu mati di Vercel (%s)", (env) => {
    vi.stubEnv("DEMO_MODE", "true");
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("VERCEL_ENV", env);
    expect(isDemoMode()).toBe(false);
  });

  it("mati bila DEMO_MODE tidak diisi", () => {
    vi.stubEnv("DEMO_MODE", "");
    expect(isDemoMode()).toBe(false);
  });
});
