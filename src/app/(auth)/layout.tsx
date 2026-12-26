export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-6 py-10">
      <div className="mb-8">
        <p className="text-3xl font-bold tracking-tight">Cashies</p>
        <p className="text-sm text-muted-foreground">Catat uang masuk & keluar dalam hitungan detik.</p>
      </div>
      {children}
    </main>
  );
}
