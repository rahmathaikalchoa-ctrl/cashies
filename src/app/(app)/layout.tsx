import { BottomNav } from "@/components/layout/bottom-nav";
import { SideNav } from "@/components/layout/side-nav";

// Guard sesi ada di proxy.ts (redirect ke /login). Setiap query juga dijaga RLS di database.
// Ukuran bertingkat:
//  HP (<768px): satu kolom + bottom nav.
//  Tablet/laptop (md 768px+, lg 1024px+): sidebar kiri, konten 3xl → 5xl.
//  Monitor PC (xl 1280px+, 2xl 1536px+): sidebar lebih lebar, konten 6xl → 7xl.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SideNav />
      <div className="md:pl-60 xl:pl-64">
        <main className="mx-auto w-full max-w-md px-4 pb-28 md:max-w-3xl md:px-8 md:pb-12 lg:max-w-5xl xl:max-w-6xl xl:px-10 2xl:max-w-7xl">{children}</main>
      </div>
      <BottomNav />
    </>
  );
}
