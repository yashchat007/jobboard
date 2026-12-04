import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const label =
    theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="h-8 w-8 shrink-0 gap-1.5 px-0 font-mono text-[10px] uppercase tracking-wide text-topbar/80 hover:bg-[color:color-mix(in_srgb,var(--topbar-fg)_12%,transparent)] hover:text-topbar sm:w-auto sm:px-2"
      onClick={toggle}
      aria-label={label}
      data-testid="theme-toggle"
    >
      {theme === "dark" ? (
        <Sun className="h-3.5 w-3.5" aria-hidden />
      ) : (
        <Moon className="h-3.5 w-3.5" aria-hidden />
      )}
      <span className="hidden sm:inline">
        {theme === "dark" ? "Light" : "Dark"}
      </span>
    </Button>
  );
}