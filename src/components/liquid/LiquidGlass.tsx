import { mountGlass, type GlassInstance } from "@liquidglassjs/core";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { GLASS_MARGIN_PX, kpiGlassSurface } from "@/lib/liquid-glass-preset";
import { cn } from "@/lib/utils";

export interface LiquidGlassProps {
  radius?: number;
  className?: string;
  contentClassName?: string;
  children: ReactNode;
}

export function LiquidGlass({
  radius = 14,
  className,
  contentClassName,
  children,
}: LiquidGlassProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const refractRef = useRef<HTMLDivElement>(null);
  const [useGlass, setUseGlass] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setUseGlass(false);
      return;
    }

    setUseGlass(true);

    const backdrop = document.querySelector("[data-glass-backdrop]");
    const opts = {
      ...kpiGlassSurface({ radius }),
      refract: refractRef.current ?? undefined,
      behind: backdrop instanceof HTMLElement ? backdrop : undefined,
      mode: "svg" as const,
    };

    let instance: GlassInstance | undefined;
    try {
      instance = mountGlass(root, opts);
    } catch {
      return;
    }
    return () => {
      instance?.dispose();
      setUseGlass(false);
    };
  }, [radius]);

  return (
    <div
      ref={rootRef}
      className={cn(useGlass ? "ps-glass" : "frosted-glass", className)}
      style={{
        ["--g-radius" as string]: `${radius}px`,
        ["--g-tint" as string]: "9",
        ["--g-margin" as string]: `${GLASS_MARGIN_PX}px`,
      }}
    >
      {useGlass ? (
        <div
          className="ps-glass__refract pointer-events-none"
          ref={refractRef}
          aria-hidden
        >
          <div className="ps-glass__refract-inner pointer-events-none">
            <div className="glass-refract-sampler" aria-hidden />
          </div>
        </div>
      ) : null}
      <div className={cn("ps-glass__content relative z-[5]", contentClassName)}>
        {children}
      </div>
    </div>
  );
}