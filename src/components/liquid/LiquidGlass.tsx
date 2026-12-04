import { mountGlass, type GlassInstance } from "@liquidglassjs/core";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const GLASS_MARGIN = 28;

export interface LiquidGlassProps {
  radius?: number;
  strength?: number;
  className?: string;
  contentClassName?: string;
  children: ReactNode;
}

export function LiquidGlass({
  radius = 14,
  strength = 14,
  className,
  contentClassName,
  children,
}: LiquidGlassProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const refractRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const opts = reduced
      ? { mode: "frost" as const, radius, strength, tint: 10 }
      : {
          refract: refractRef.current ?? undefined,
          mode: "auto" as const,
          radius,
          strength,
          tint: 10,
        };

    const instance: GlassInstance = mountGlass(root, opts);
    return () => instance.dispose();
  }, [radius, strength]);

  return (
    <div
      ref={rootRef}
      className={cn("ps-glass", className)}
      style={{
        ["--g-radius" as string]: `${radius}px`,
        ["--g-tint" as string]: "10",
        ["--g-margin" as string]: `${GLASS_MARGIN}px`,
      }}
    >
      <div
        className="ps-glass__refract pointer-events-none"
        ref={refractRef}
        aria-hidden
      >
        <div className="ps-glass__refract-inner pointer-events-none">
          <div className="liquid-scene" />
        </div>
      </div>
      <div className={cn("ps-glass__content relative z-10", contentClassName)}>
        {children}
      </div>
    </div>
  );
}