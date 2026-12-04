import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";

interface AppShellProps {
  sidebar: ReactNode;
  children: ReactNode;
  mobileNav?: ReactNode;
  theme: "dark" | "light";
  onThemeToggle: () => void;
}

export function AppShell({
  sidebar,
  children,
  mobileNav,
  theme,
  onThemeToggle,
}: AppShellProps) {
  return (
    <div className="relative min-h-dvh bg-base">
      <div className="canvas-blobs" aria-hidden>
        <div className="canvas-blob canvas-blob-kpi" />
        <div className="canvas-blob canvas-blob-toolbar" />
        <div className="canvas-blob canvas-blob-roles" />
      </div>
      <div className="relative z-[1] p-2 sm:p-3 md:p-4">
        {mobileNav}
        <div
          className="frosted-glass-shell mx-auto flex min-h-[calc(100dvh-16px)] w-full max-w-[1440px] overflow-hidden sm:min-h-[calc(100dvh-24px)] sm:rounded-[18px] md:min-h-[calc(100dvh-32px)]"
          data-testid="app-shell"
        >
          <aside className="hidden w-[170px] shrink-0 flex-col border-r border-border bg-hover backdrop-blur-[20px] md:flex">
            {sidebar}
          </aside>
          <main className="relative flex min-w-0 flex-1 flex-col overflow-y-auto">
            <div className="absolute right-3 top-3 z-20 md:right-4 md:top-4">
              <ThemeToggle theme={theme} onToggle={onThemeToggle} />
            </div>
            <div className="shell-hero-glow" aria-hidden />
            <div className="relative z-10 flex min-h-0 flex-1 flex-col">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}