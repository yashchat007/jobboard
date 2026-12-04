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
  return (
    <header className="px-4 pb-2 pt-5 sm:px-6 sm:pt-6" data-testid="hero">
      <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        Find your next{" "}
        <span className="font-serif italic font-normal text-foreground/95">
          internship
        </span>
        .
      </h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        {formatLastUpdatedKolkata(lastUpdated)}
        <span className="text-muted/80"> · Refreshes every 6 hours</span>
      </p>
      <p className="mt-1 font-mono text-xs tabular-nums text-muted">
        Showing{" "}
        <span className="text-accent-link">{resultCount}</span> of{" "}
        <span className="text-foreground">{totalCount}</span> currently open roles
      </p>
    </header>
  );
}