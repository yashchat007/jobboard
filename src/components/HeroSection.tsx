import { formatLastUpdatedKolkata } from "@/lib/format-datetime";

interface HeroSectionProps {
  lastUpdated: string | null;
  resultCount: number;
  totalCount: number;
}

export function HeroSection({
  lastUpdated,
  resultCount,
  totalCount,
}: HeroSectionProps) {
  const subtitle = `${formatLastUpdatedKolkata(lastUpdated)} · Refreshes every 6 hours`;

  return (
    <header className="pt-4 md:pt-5" data-testid="hero">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-[2.25rem] md:leading-tight">
        Find your next{" "}
        <span className="font-serif italic font-normal text-foreground/95">
          internship
        </span>
        .
      </h1>
      <p className="mt-2 truncate text-sm text-muted" title={subtitle}>
        {subtitle}
      </p>
      <p className="mt-1 font-mono text-xs tabular-nums text-muted lg:hidden">
        Showing{" "}
        <span className="text-accent-link">{resultCount}</span> of{" "}
        <span className="text-foreground">{totalCount}</span> currently open roles
      </p>
    </header>
  );
}