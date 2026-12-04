import { ThemeToggle } from "@/components/ThemeToggle";

export function SiteTopBar() {
  return (
    <div
      className="relative z-10 flex min-h-9 shrink-0 flex-nowrap items-center justify-between gap-2 border-b border-border bg-header px-3 py-1.5 text-sm text-topbar sm:gap-3 sm:px-6 sm:py-2"
      role="banner"
      data-testid="site-top-bar"
    >
      <p className="min-w-0 flex-1 truncate font-mono text-[10px] uppercase tracking-wide text-topbar/90 sm:text-[11px]">
        <span className="sm:hidden">SWE interns · ~4×/day</span>
        <span className="hidden sm:inline">
          India SWE intern openings · refreshed ~4× a day
        </span>
      </p>
      <ThemeToggle />
    </div>
  );
}