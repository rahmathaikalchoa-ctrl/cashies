import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";

function toLocalDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function shiftISO(iso: string, days: number) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export function previousDay(today: string) {
  return shiftISO(today, -1);
}

/** "Hari ini" / "Kemarin" / "Rabu, 24 Des" (tahun ditulis bila beda dari tahun ini). */
export function formatDayHeader(iso: string, today: string): string {
  if (iso === today) return "Hari ini";
  if (iso === shiftISO(today, -1)) return "Kemarin";
  const sameYear = iso.slice(0, 4) === today.slice(0, 4);
  return format(toLocalDate(iso), sameYear ? "EEEE, d MMM" : "EEEE, d MMM yyyy", { locale: localeId });
}

/** "26 Des 2026" */
export function formatDate(iso: string): string {
  return format(toLocalDate(iso), "d MMM yyyy", { locale: localeId });
}
