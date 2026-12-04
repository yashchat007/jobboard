import { mountGlassButton, type GlassButton } from "@liquidglassjs/core";
import { ExternalLink } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface LiquidGlassApplyLinkProps {
  href: string;
  className?: string;
  compact?: boolean;
}

export function LiquidGlassApplyLink({
  href,
  className,
  compact = false,
}: LiquidGlassApplyLinkProps) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    let glass: GlassButton | undefined;
    try {
      glass = mountGlassButton(el, {
        radius: 999,
        strength: 12,
        depth: 14,
        blur: 1,
      });
    } catch {
      return;
    }
    return () => glass?.dispose();
  }, []);

  return (
    <a
      ref={ref}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "pressable inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full border border-accent bg-transparent px-3 text-xs font-medium text-accent-link hover:bg-accent-tint",
        compact && "px-2.5",
        className,
      )}
    >
      Apply
      <ExternalLink className="h-3.5 w-3.5" aria-hidden />
    </a>
  );
}