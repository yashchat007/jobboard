import type { ReactNode } from "react";

interface AppShellProps {
  sidebar: ReactNode;
  children: ReactNode;
  mobileNav?: ReactNode;
}

export function AppShell({ sidebar, children, mobileNav }: AppShellProps) {
  return (
    <div className="relative min-h-dvh bg-base">
      <div className="gradient-ambient" aria-hidden />
      <div className="relative p-2 sm:p-3 md:p-4">
        {mobileNav}
        <div
          className="glass-panel mx-auto flex min-h-[calc(100dvh-16px)] w-full max-w-[1440px] overflow-hidden border-glass shadow-[0_24px_80px_rgba(0,0,0,0.45)] sm:min-h-[calc(100dvh-24px)] sm:rounded-[18px] md:min-h-[calc(100dvh-32px)]"
          data-testid="app-shell"
        >
          <aside className="hidden w-[170px] shrink-0 flex-col border-r border-border bg-panel/40 md:flex">
            {sidebar}
          </aside>
          <main className="relative flex min-w-0 flex-1 flex-col overflow-y-auto">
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