import { interpolateLab, scaleThreshold } from "d3";

// Diverging scale: sky-cyan (undervalued) <- neutral grey -> hot pink (overvalued).
// Poles validated for red/green colour-blindness (deutan ΔE 14 on the navy surface).
export const UNDER = "#2bb8ff";
export const OVER = "#ff4fa3";
export const NEUTRAL = "#3d3b52";
export const NO_DATA = "#16142e";

// Five steps per arm; ±5% counts as "about fair".
export const THRESHOLDS = [-0.6, -0.45, -0.3, -0.15, -0.05, 0.05, 0.15, 0.3, 0.45, 0.6];

const arm = (pole: string) => [0.3, 0.48, 0.66, 0.84, 1].map((t) => interpolateLab(NEUTRAL, pole)(t));
export const BINS = [...arm(UNDER).reverse(), NEUTRAL, ...arm(OVER)];

export const colorScale = scaleThreshold<number, string>().domain(THRESHOLDS).range(BINS);

export const colorFor = (v: number | null) => (v === null ? NO_DATA : colorScale(v));
