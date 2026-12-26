import {
  ArrowLeftRight,
  Banknote,
  Briefcase,
  Bus,
  CircleEllipsis,
  Coffee,
  Fuel,
  Gamepad2,
  Gift,
  GraduationCap,
  HeartPulse,
  House,
  Landmark,
  Laptop,
  PiggyBank,
  Plane,
  Receipt,
  Scale,
  Shirt,
  ShoppingCart,
  Smartphone,
  TrendingUp,
  Utensils,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/** Nama ikon yang disimpan di database → komponen Lucide. */
export const ICONS: Record<string, LucideIcon> = {
  utensils: Utensils,
  coffee: Coffee,
  "shopping-cart": ShoppingCart,
  bus: Bus,
  fuel: Fuel,
  plane: Plane,
  house: House,
  receipt: Receipt,
  "graduation-cap": GraduationCap,
  "gamepad-2": Gamepad2,
  shirt: Shirt,
  "heart-pulse": HeartPulse,
  gift: Gift,
  briefcase: Briefcase,
  laptop: Laptop,
  "trending-up": TrendingUp,
  "piggy-bank": PiggyBank,
  banknote: Banknote,
  wallet: Wallet,
  landmark: Landmark,
  smartphone: Smartphone,
  scale: Scale,
  "arrow-left-right": ArrowLeftRight,
  "circle-ellipsis": CircleEllipsis,
};

export const CATEGORY_ICON_CHOICES = [
  "utensils", "coffee", "shopping-cart", "bus", "fuel", "plane", "house", "receipt",
  "graduation-cap", "gamepad-2", "shirt", "heart-pulse", "gift", "briefcase", "laptop",
  "trending-up", "piggy-bank", "banknote", "circle-ellipsis",
] as const;

export const WALLET_ICON_CHOICES = ["wallet", "landmark", "smartphone", "piggy-bank", "banknote"] as const;

/** Warna pilihan: 8 slot kategorikal tervalidasi (CVD-safe) + abu-abu. */
export const COLOR_CHOICES = [
  "#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647", "#64748b",
] as const;

/** Lingkaran ikon berwarna. Identitas tidak hanya lewat warna: selalu ada ikon + nama di sebelahnya. */
export function EntityIcon({
  icon,
  color,
  className,
  size = "md",
}: {
  icon: string | null;
  color: string | null;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const Icon = (icon && ICONS[icon]) || CircleEllipsis;
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full text-white",
        size === "sm" && "size-7",
        size === "md" && "size-9",
        size === "lg" && "size-11",
        className,
      )}
      style={{ backgroundColor: color ?? "#64748b" }}
    >
      <Icon className={size === "sm" ? "size-3.5" : "size-4.5"} />
    </span>
  );
}
