import { ThemeToggle } from "@/components/ThemeToggle";

export function SiteTopBar() {
  return (
    <div
      className="relative z-10 flex items-center justify-between gap-3 border-b border-border bg-header px-4 py-2 text-sm text-cream sm:px-6"
      role="banner"
    >
      <p className="font-mono text-[11px] uppercase tracking-wide text-cream/90">
        India SWE intern openings · refreshed every 6h
      </p>
      <ThemeToggle />
    </div>
  );
}