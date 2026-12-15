import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { formatDate, formatPct } from "../data";
import { OVER, UNDER } from "../colors";

export interface Point {
  date: string;
  value: number | null;
}

interface Props {
  points: Point[];
  currentDate: string;
  onPickDate: (date: string) => void;
  label: string;
}

const H = 200;
const M = { top: 12, right: 12, bottom: 24, left: 44 };

export function HistoryChart({ points, currentDate, onPickDate, label }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapRef.current!;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(240, entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const parsed = useMemo(
    () => points.map((p) => ({ ...p, t: new Date(`${p.date}T00:00:00Z`) })),
    [points],
  );

  const x = d3
    .scaleUtc()
    .domain(d3.extent(parsed, (p) => p.t) as [Date, Date])
    .range([M.left, width - M.right]);
  const vals = parsed.flatMap((p) => (p.value === null ? [] : [p.value]));
  const lo = Math.min(0, d3.min(vals) ?? 0);
  const hi = Math.max(0, d3.max(vals) ?? 0);
  const pad = Math.max(0.05, (hi - lo) * 0.1);
  const y = d3
    .scaleLinear()
    .domain([lo - pad, hi + pad])
    .nice(5)
    .range([H - M.bottom, M.top]);
  const y0 = y(0);

  const defined = (p: { value: number | null }) => p.value !== null;
  const line = d3
    .line<(typeof parsed)[number]>()
    .defined(defined)
    .x((p) => x(p.t))
    .y((p) => y(p.value!))
    .curve(d3.curveMonotoneX);
  const area = d3
    .area<(typeof parsed)[number]>()
    .defined(defined)
    .x((p) => x(p.t))
    .y0(y0)
    .y1((p) => y(p.value!))
    .curve(d3.curveMonotoneX);

  const current = parsed.find((p) => p.date === currentDate);
  const hovered = hoverIdx !== null ? parsed[hoverIdx] : null;

  const nearest = (clientX: number, rect: DOMRect) => {
    const t = x.invert(((clientX - rect.left) / rect.width) * width);
    const i = d3.bisector((p: (typeof parsed)[number]) => p.t).center(parsed, t);
    return parsed[i]?.value === null ? null : i;
  };

  const xTicks = x.ticks(width < 360 ? 4 : 7);
  const yTicks = y.ticks(5);
  const [clipId] = useState(() => `clip-${Math.random().toString(36).slice(2)}`);

  return (
    <div className="history-chart" ref={wrapRef}>
      <svg
        width={width}
        height={H}
        role="img"
        aria-label={label}
        onMouseMove={(e) => setHoverIdx(nearest(e.clientX, e.currentTarget.getBoundingClientRect()))}
        onMouseLeave={() => setHoverIdx(null)}
        onClick={(e) => {
          const i = nearest(e.clientX, e.currentTarget.getBoundingClientRect());
          if (i !== null) onPickDate(parsed[i].date);
        }}
      >
        <defs>
          <clipPath id={`${clipId}-above`}>
            <rect x={0} y={0} width={width} height={y0} />
          </clipPath>
          <clipPath id={`${clipId}-below`}>
            <rect x={0} y={y0} width={width} height={H - y0} />
          </clipPath>
        </defs>

        {yTicks.map((t) => (
          <g key={t} className="grid">
            <line x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} />
            <text x={M.left - 6} y={y(t)} dy="0.32em" textAnchor="end">
              {formatPct(t)}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text key={+t} className="axis-x" x={x(t)} y={H - 6} textAnchor="middle">
            {t.getUTCFullYear()}
          </text>
        ))}

        <path d={area(parsed) ?? ""} fill={OVER} opacity={0.28} clipPath={`url(#${clipId}-above)`} />
        <path d={area(parsed) ?? ""} fill={UNDER} opacity={0.28} clipPath={`url(#${clipId}-below)`} />
        <line className="zero" x1={M.left} x2={width - M.right} y1={y0} y2={y0} />
        <path d={line(parsed) ?? ""} className="history-line" />

        {current && current.value !== null && (
          <circle className="current-dot" cx={x(current.t)} cy={y(current.value)} r={5} />
        )}

        {hovered && hovered.value !== null && (
          <g className="crosshair">
            <line x1={x(hovered.t)} x2={x(hovered.t)} y1={M.top} y2={H - M.bottom} />
            <circle cx={x(hovered.t)} cy={y(hovered.value)} r={4} />
          </g>
        )}
      </svg>
      <div className="history-readout" aria-live="polite">
        {hovered && hovered.value !== null ? (
          <>
            <strong>{formatPct(hovered.value)}</strong> in {formatDate(hovered.date)} · click to jump there
          </>
        ) : (
          <>Hover the chart to explore · click to jump to that date</>
        )}
      </div>
    </div>
  );
}
