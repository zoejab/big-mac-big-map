import type { Metric } from "../data";
import { BINS, NO_DATA, THRESHOLDS } from "../colors";

interface ControlsProps {
  metric: Metric;
  onMetric: (m: Metric) => void;
  currency: string;
  currencies: { code: string; label: string }[];
  onCurrency: (c: string) => void;
}

export function Controls({ metric, onMetric, currency, currencies, onCurrency }: ControlsProps) {
  return (
    <div className="controls">
      <div className="control">
        <span className="control-label" id="metric-label">
          Index
        </span>
        <div className="segmented" role="radiogroup" aria-labelledby="metric-label">
          {(
            [
              ["raw", "Raw"],
              ["adjusted", "GDP-adjusted"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={metric === value}
              className={metric === value ? "active" : ""}
              onClick={() => onMetric(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="control-hint">
          {metric === "raw"
            ? "Straight burger-price comparison with the US."
            : "Compared with what a burger should cost at that country's income level."}
        </p>
      </div>

      <label className="control">
        <span className="control-label">Show prices in</span>
        <select value={currency} onChange={(e) => onCurrency(e.target.value)}>
          {currencies.map((c) => (
            <option key={c.code} value={c.code}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export function Legend() {
  const labels = THRESHOLDS.map((t) => `${t > 0 ? "+" : ""}${Math.round(t * 100)}`);
  return (
    <figure className="legend" aria-label="Colour legend">
      <div className="legend-ends">
        <span>◀ Undervalued (cheap burgers)</span>
        <span>Overvalued (pricey burgers) ▶</span>
      </div>
      <div className="legend-bar">
        {BINS.map((c) => (
          <span key={c} style={{ background: c }} />
        ))}
      </div>
      <div className="legend-labels">
        {labels.map((l, i) => (
          <span key={l} style={{ left: `${((i + 1) / BINS.length) * 100}%` }}>
            {l}%
          </span>
        ))}
      </div>
      <div className="legend-nodata">
        <span style={{ background: NO_DATA }} /> No data
      </div>
    </figure>
  );
}
