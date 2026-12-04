import type { GlassOptions } from "@liquidglassjs/core";

export const GLASS_MARGIN_PX = 32;

export function kpiGlassSurface(
  partial?: Partial<GlassOptions>,
): Partial<GlassOptions> {
  return {
    radius: 14,
    strength: 18,
    depth: 22,
    dome: 14,
    edge: 0.95,
    chroma: 0.35,
    blur: 2,
    tint: 9,
    spec: 0.9,
    ...partial,
  };
}