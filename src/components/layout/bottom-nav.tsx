"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/utils";
import { isActivePath, NAV_ITEMS as ITEMS, type NavItem as Item } from "./nav-items";

function NavLink({ href, label, icon: Icon, active }: Item & { active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-0.5 text-xs",
        active ? "font-medium text-foreground" : "text-muted-foreground",
      )}
    >
      <Icon className="size-5" aria-hidden />
      {label}
    </Link>
  );
}

function ActiveNavLink(item: Item) {
  const pathname = usePathname();
  return <NavLink {...item} active={isActivePath(pathname, item.href)} />;
}

/** Path baru tersedia saat runtime: selama prerender tampilkan link non-aktif. */
function NavItem(item: Item) {
  return (
    <Suspense fallback={<NavLink {...item} active={false} />}>
      <ActiveNavLink {...item} />
    </Suspense>
  );
}

/** Bottom navigation (khusus HP; disembunyikan di md ke atas) + tombol tambah (FAB) di tengah, selalu terlihat. */
export function BottomNav() {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-40 border-t md:hidden bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <div className="mx-auto flex h-16 max-w-md items-center px-2">
        <NavItem {...ITEMS[0]} />
        <NavItem {...ITEMS[1]} />
        <div className="flex flex-1 justify-center">
          <Link
            href="/transaksi/baru"
            aria-label="Tambah transaksi"
            className="-mt-8 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-background"
          >
            <Plus className="size-7" aria-hidden />
          </Link>
        </div>
        <NavItem {...ITEMS[2]} />
        <NavItem {...ITEMS[3]} />
      </div>
    </nav>
  );
}
