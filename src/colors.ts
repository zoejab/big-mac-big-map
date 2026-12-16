import { scaleThreshold } from "d3";

// Diverging scale: cobalt (cheap burgers, undervalued) <- mustard ("about fair") -> crimson (pricey, overvalued).
// Each arm also steps light -> dark, so the scale still reads without hue (colour-blind safe).
export const UNDER = "#0B5BD3";
export const OVER = "#E0281A";
export const NO_DATA = "#ECE5D8";
export const INK = "#463D36";

// Seven bins; ±5% counts as "about fair".
export const THRESHOLDS = [-0.4, -0.2, -0.05, 0.05, 0.2, 0.4];
export const BINS = ["#0B5BD3", "#3D8BF2", "#9CC6FF", "#FFD23F", "#FFA383", "#FF6A3D", "#E0281A"];

export const colorScale = scaleThreshold<number, string>().domain(THRESHOLDS).range(BINS);

export const colorFor = (v: number | null) => (v === null ? NO_DATA : colorScale(v));

/** Readable text colour (dark ink or cream) to put on top of a fill colour. */
export function textOn(fill: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(fill.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // Contrast against cream (#FFFDF7, L≈0.98) vs dark ink (#2A2420, L≈0.018).
  return (0.98 + 0.05) / (lum + 0.05) >= (lum + 0.05) / (0.018 + 0.05) ? "#FFFDF7" : "#2A2420";
}
