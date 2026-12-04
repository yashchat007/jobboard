import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface HandGlassProps {
  className?: string;
  children: ReactNode;
}

export function HandGlass({ className, children }: HandGlassProps) {
  return <div className={cn("hand-glass", className)}>{children}</div>;
}