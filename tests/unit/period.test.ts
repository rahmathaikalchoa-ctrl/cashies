import { describe, expect, it } from "vitest";
import {
  currentPeriod,
  formatPeriodLabel,
  getPeriodRange,
  isValidPeriod,
  periodForDate,
  shiftPeriod,
  todayJakarta,
} from "@/lib/period";

describe("todayJakarta", () => {
  it("memakai UTC+7, bukan UTC", () => {
    // 26 Des 2026 18:30 UTC = 27 Des 01:30 WIB
    expect(todayJakarta(new Date("2026-12-26T18:30:00Z"))).toBe("2026-12-27");
    // 26 Des 2026 16:59 UTC = 26 Des 23:59 WIB
    expect(todayJakarta(new Date("2026-12-26T16:59:00Z"))).toBe("2026-12-26");
  });
});

describe("getPeriodRange", () => {
  it("awal bulan tanggal 1", () => {
    expect(getPeriodRange("2026-11", 1)).toEqual({ start: "2026-11-01", end: "2026-11-30" });
    expect(getPeriodRange("2026-12", 1)).toEqual({ start: "2026-12-01", end: "2026-12-31" });
    expect(getPeriodRange("2028-02", 1)).toEqual({ start: "2028-02-01", end: "2028-02-29" });
  });

  it("awal bulan custom: label = bulan siklus dimulai", () => {
    expect(getPeriodRange("2026-11", 25)).toEqual({ start: "2026-11-25", end: "2026-12-24" });
    expect(getPeriodRange("2026-12", 25)).toEqual({ start: "2026-12-25", end: "2027-01-24" });
    expect(getPeriodRange("2027-01", 28)).toEqual({ start: "2027-01-28", end: "2027-02-27" });
  });

  it("menolak input tidak valid", () => {
    expect(() => getPeriodRange("2026-13", 1)).toThrow();
    expect(() => getPeriodRange("2026-11", 29)).toThrow();
    expect(() => getPeriodRange("2026-11", 0)).toThrow();
  });
});

describe("periodForDate", () => {
  it("awal bulan tanggal 1", () => {
    expect(periodForDate("2026-11-01", 1)).toBe("2026-11");
    expect(periodForDate("2026-11-30", 1)).toBe("2026-11");
  });

  it("awal bulan custom", () => {
    expect(periodForDate("2026-11-24", 25)).toBe("2026-10");
    expect(periodForDate("2026-11-25", 25)).toBe("2026-11");
    expect(periodForDate("2026-12-24", 25)).toBe("2026-11");
    expect(periodForDate("2027-01-10", 25)).toBe("2026-12");
  });

  it("konsisten dengan getPeriodRange", () => {
    for (const day of [1, 10, 25, 28]) {
      const { start, end } = getPeriodRange("2026-12", day);
      expect(periodForDate(start, day)).toBe("2026-12");
      expect(periodForDate(end, day)).toBe("2026-12");
    }
  });
});

describe("currentPeriod", () => {
  it("memakai tanggal Jakarta", () => {
    // 31 Okt 2026 18:00 UTC = 1 Nov 01:00 WIB
    expect(currentPeriod(1, todayJakarta(new Date("2026-10-31T18:00:00Z")))).toBe("2026-11");
    expect(currentPeriod(25, todayJakarta(new Date("2026-12-26T03:00:00Z")))).toBe("2026-12");
  });
});

describe("shiftPeriod", () => {
  it("maju dan mundur melewati tahun", () => {
    expect(shiftPeriod("2026-12", 1)).toBe("2027-01");
    expect(shiftPeriod("2026-01", -1)).toBe("2025-12");
    expect(shiftPeriod("2026-06", -18)).toBe("2024-12");
  });
});

describe("isValidPeriod & formatPeriodLabel", () => {
  it("validasi", () => {
    expect(isValidPeriod("2026-11")).toBe(true);
    expect(isValidPeriod("2026-00")).toBe(false);
    expect(isValidPeriod("26-11")).toBe(false);
    expect(isValidPeriod(undefined)).toBe(false);
  });

  it("label Indonesia", () => {
    expect(formatPeriodLabel("2026-11")).toBe("Nov 2026");
    expect(formatPeriodLabel("2026-12", 1)).toBe("Des 2026");
    expect(formatPeriodLabel("2026-11", 25)).toBe("25 Nov – 24 Des 2026");
    expect(formatPeriodLabel("2026-12", 25)).toBe("25 Des 2026 – 24 Jan 2027");
  });
});
