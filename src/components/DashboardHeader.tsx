import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ThemeMode } from "@/hooks/useTheme";

interface DashboardHeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  lastUpdated: string | null;
  loading: boolean;
}

export function DashboardHeader({
  theme,
  onToggleTheme,
  lastUpdated,
  loading,
}: DashboardHeaderProps) {
  return (
    <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
          India · SWE intern
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Openings dashboard
        </h1>
        <p className="mt-2 font-mono text-xs text-muted tabular-nums">
          {loading
            ? "Loading dataset…"
            : lastUpdated
              ? `Last updated ${lastUpdated}`
              : "Last updated unknown"}
        </p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onToggleTheme}
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        data-testid="theme-toggle"
      >
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        <span className="font-mono text-xs uppercase">
          {theme === "dark" ? "Light" : "Dark"}
        </span>
      </Button>
    </header>
  );
}