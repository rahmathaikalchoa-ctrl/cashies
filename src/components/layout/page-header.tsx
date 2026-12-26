export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="flex items-center justify-between py-4 md:py-6">
      <h1 className="text-xl font-bold tracking-tight md:text-2xl">{title}</h1>
      {children}
    </header>
  );
}
