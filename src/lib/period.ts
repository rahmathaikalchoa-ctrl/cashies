/**
 * Periode (siklus bulan) Cashies.
 *
 * Konvensi: label periode "YYYY-MM" = bulan tempat siklus DIMULAI.
 * Dengan month_start_day = 25, periode "2026-11" = 25 Nov 2026 s.d. 24 Des 2026.
 * Semua tanggal berupa string "YYYY-MM-DD" di zona Asia/Jakarta (UTC+7, tanpa DST).
 */

import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";

export type Period = string; // "YYYY-MM"
export type ISODate = string; // "YYYY-MM-DD"

const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;
const PERIOD_RE = /^(\d{4})-(0[1-9]|1[0-2])$/;

export function isValidPeriod(value: unknown): value is Period {
  return typeof value === "string" && PERIOD_RE.test(value);
}

function assertStartDay(day: number) {
  if (!Number.isInteger(day) || day < 1 || day > 28) {
    throw new RangeError(`month_start_day harus 1–28, didapat ${day}`);
  }
}

function parsePeriod(period: Period): { year: number; month: number } {
  const m = PERIOD_RE.exec(period);
  if (!m) throw new RangeError(`Periode tidak valid: ${period}`);
  return { year: Number(m[1]), month: Number(m[2]) };
}

function pad(n: number, len = 2) {
  return String(n).padStart(len, "0");
}

/** Date UTC tengah malam → "YYYY-MM-DD" */
function toISODate(d: Date): ISODate {
  return `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

function fromISODate(s: ISODate): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Tanggal hari ini di Asia/Jakarta. */
export function todayJakarta(now: Date): ISODate {
  return toISODate(new Date(now.getTime() + JAKARTA_OFFSET_MS));
}

/** Rentang inklusif [start, end] untuk sebuah periode. */
export function getPeriodRange(period: Period, monthStartDay = 1): { start: ISODate; end: ISODate } {
  assertStartDay(monthStartDay);
  const { year, month } = parsePeriod(period);
  const start = new Date(Date.UTC(year, month - 1, monthStartDay));
  // Hari terakhir = (awal periode berikutnya) − 1 hari
  const nextStart = new Date(Date.UTC(year, month, monthStartDay));
  const end = new Date(nextStart.getTime() - 24 * 60 * 60 * 1000);
  return { start: toISODate(start), end: toISODate(end) };
}

/** Periode tempat sebuah tanggal berada. */
export function periodForDate(date: ISODate, monthStartDay = 1): Period {
  assertStartDay(monthStartDay);
  const d = fromISODate(date);
  let year = d.getUTCFullYear();
  let month = d.getUTCMonth() + 1;
  if (d.getUTCDate() < monthStartDay) {
    month -= 1;
    if (month === 0) {
      month = 12;
      year -= 1;
    }
  }
  return `${pad(year, 4)}-${pad(month)}`;
}

export function currentPeriod(monthStartDay: number, today: ISODate): Period {
  return periodForDate(today, monthStartDay);
}

export function shiftPeriod(period: Period, delta: number): Period {
  const { year, month } = parsePeriod(period);
  const index = year * 12 + (month - 1) + delta;
  return `${pad(Math.floor(index / 12), 4)}-${pad((index % 12) + 1)}`;
}

/**
 * Label untuk pemilih bulan.
 * Awal bulan tgl 1 → "Nov 2026"; custom → "25 Nov – 24 Des 2026".
 */
export function formatPeriodLabel(period: Period, monthStartDay = 1): string {
  const { start, end } = getPeriodRange(period, monthStartDay);
  const s = fromISODate(start);
  const e = fromISODate(end);
  const fmt = (d: Date, pattern: string) =>
    format(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()), pattern, { locale: localeId });

  if (monthStartDay === 1) return fmt(s, "MMM yyyy");
  if (s.getUTCFullYear() === e.getUTCFullYear()) {
    return `${fmt(s, "d MMM")} – ${fmt(e, "d MMM yyyy")}`;
  }
  return `${fmt(s, "d MMM yyyy")} – ${fmt(e, "d MMM yyyy")}`;
}
