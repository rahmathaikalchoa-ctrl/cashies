import { House, List, Settings, Wallet } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Beranda", icon: House },
  { href: "/transaksi", label: "Riwayat", icon: List },
  { href: "/dompet", label: "Dompet", icon: Wallet },
  { href: "/pengaturan", label: "Lainnya", icon: Settings },
] as const;

export type NavItem = (typeof NAV_ITEMS)[number];

/** Halaman tambah transaksi punya tombolnya sendiri (FAB / "Catat transaksi"), bukan bagian Riwayat. */
export function isActivePath(pathname: string, href: string) {
  if (pathname === "/transaksi/baru") return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
