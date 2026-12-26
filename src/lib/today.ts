import "server-only";
import { io } from "next/cache";
import { todayJakarta, type ISODate } from "@/lib/period";

/**
 * Tanggal hari ini (Asia/Jakarta) saat request.
 * `await io()` wajib sebelum `new Date()` agar Next tidak membekukan tanggal saat prerender
 * (cacheComponents). Pemanggil harus berada di dalam <Suspense>.
 */
export async function getToday(): Promise<ISODate> {
  await io();
  return todayJakarta(new Date());
}
