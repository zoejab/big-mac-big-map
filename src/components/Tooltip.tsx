import { useLayoutEffect, useRef, useState } from "react";
import { formatMoney, formatPct, priceIn, valueOf, verdict, type Metric, type Observation } from "../data";
import { colorFor } from "../colors";
import type { HoverInfo } from "./WorldMap";

interface Props {
  hover: HoverInfo;
  survey: Map<string, Observation>;
  metric: Metric;
  currency: string;
}

export function Tooltip({ hover, survey, metric, currency }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ left: hover.x, top: hover.y });
  const o = survey.get(hover.iso)!;
  const v = valueOf(o, metric);
  const converted = priceIn(o, currency, survey);

  // Keep the tooltip on-screen: flip left/up when near the right/bottom edge.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    const pad = 14;
    let left = hover.x + pad;
    let top = hover.y + pad;
    if (left + width > window.innerWidth - 8) left = hover.x - width - pad;
    if (top + height > window.innerHeight - 8) top = hover.y - height - pad;
    setPos({ left: Math.max(8, left), top: Math.max(8, top) });
  }, [hover.x, hover.y]);

  const regionNote = hover.iso === "EUZ" && hover.shapeName !== o.name ? `${hover.shapeName} · ` : "";

  return (
    <div ref={ref} className="tooltip" style={pos} role="tooltip">
      <div className="tt-head">
        <span className="tt-swatch" style={{ background: colorFor(v) }} />
        <span className="tt-name">
          {regionNote}
          {o.name}
        </span>
      </div>
      <div className="tt-value" style={{ color: v === null || o.iso === "USA" ? undefined : v < 0 ? "#0B5BD3" : "#C2200F" }}>
        {o.iso === "USA" ? "Base" : formatPct(v)}
      </div>
      <p className="tt-verdict">{verdict(o, metric)}</p>
      <dl className="tt-grid">
        <dt>Big Mac price</dt>
        <dd>{formatMoney(o.localPrice, o.currency)}</dd>
        {currency !== o.currency && converted !== null && (
          <>
            <dt>In {currency}</dt>
            <dd>{formatMoney(converted, currency)}</dd>
          </>
        )}
        {o.iso !== "USA" && (
          <>
            <dt>Exchange rate</dt>
            <dd>
              {o.dollarEx.toLocaleString("en-US", { maximumFractionDigits: 2 })} {o.currency}/$
            </dd>
          </>
        )}
      </dl>
      <p className="tt-hint">Click for full details</p>
    </div>
  );
}
