import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ThemeMode } from "@/hooks/useTheme";

interface SiteTopBarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function SiteTopBar({ theme, onToggleTheme }: SiteTopBarProps) {
  return (
    <div
      className="flex items-center justify-between gap-4 bg-header px-4 py-2 text-sm text-cream sm:px-6"
      role="banner"
    >
      <p className="font-mono text-[11px] uppercase tracking-wide text-cream/90">
        India SWE intern openings · refreshed every 6h
      </p>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onToggleTheme}
        className="h-8 border border-cream/20 text-cream hover:bg-cream/10 hover:text-cream"
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        data-testid="theme-toggle"
      >
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        <span className="font-mono text-[10px] uppercase tracking-wide">
          {theme === "dark" ? "Light" : "Dark"}
        </span>
      </Button>
    </div>
  );
}