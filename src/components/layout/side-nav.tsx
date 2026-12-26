"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/utils";
import { isActivePath, NAV_ITEMS, type NavItem } from "./nav-items";

function SideLink({ href, label, icon: Icon, active }: NavItem & { active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-10 items-center gap-3 rounded-lg px-3 text-sm",
        active ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
      )}
    >
      <Icon className="size-5" aria-hidden />
      {label}
    </Link>
  );
}

function ActiveSideLink(item: NavItem) {
  const pathname = usePathname();
  return <SideLink {...item} active={isActivePath(pathname, item.href)} />;
}

/** Navigasi samping untuk layar laptop/PC (md ke atas). Di HP diganti BottomNav. */
export function SideNav() {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col xl:w-64 gap-6 border-r bg-background p-4 md:flex"
    >
      <Link href="/dashboard" className="px-3 pt-2 text-xl font-bold tracking-tight">
        Cashies
      </Link>
      <Link
        href="/transaksi/baru"
        className="flex h-11 items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        <Plus className="size-5" aria-hidden />
        Catat transaksi
      </Link>
      <div className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <Suspense key={item.href} fallback={<SideLink {...item} active={false} />}>
            <ActiveSideLink {...item} />
          </Suspense>
        ))}
      </div>
    </nav>
  );
}
