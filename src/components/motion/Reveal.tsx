import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/** Layout wrapper only — no entrance animation (stable first paint for glass + screenshots). */
export function Reveal({ children, className }: RevealProps) {
  return <div className={className}>{children}</div>;
}