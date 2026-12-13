export function PageTitle({ title, subtitle }: { title: string; subtitle?: React.ReactNode }) {
  return (
    <header>
      <h1 className="mt-1 text-[30px] leading-[1.1] font-bold tracking-tight landscape-phone:text-2xl">
        {title}
      </h1>
      {subtitle && <p className="mt-1.5 text-[15px] text-muted-foreground">{subtitle}</p>}
    </header>
  );
}
