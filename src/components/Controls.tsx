import type { Metric } from "../data";
import { BINS, NO_DATA, THRESHOLDS } from "../colors";

interface ControlsProps {
  metric: Metric;
  onMetric: (m: Metric) => void;
  currency: string;
  currencies: { code: string; label: string }[];
  onCurrency: (c: string) => void;
  surveyLabel: string;
  surveyCount: number;
}

export function Controls({
  metric,
  onMetric,
  currency,
  currencies,
  onCurrency,
  surveyLabel,
  surveyCount,
}: ControlsProps) {
  return (
    <div className="controls" role="group" aria-label="Map settings">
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
        <span className="select-wrap">
          <select value={currency} onChange={(e) => onCurrency(e.target.value)}>
            {currencies.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </span>
      </label>

      <div className="control survey-info">
        <span className="control-label">Survey</span>
        <p>
          <strong>{surveyLabel}</strong> <span>{surveyCount} currencies</span>
        </p>
      </div>
    </div>
  );
}

export function Legend() {
  const labels = THRESHOLDS.map((t) => `${t > 0 ? "+" : "−"}${Math.abs(Math.round(t * 100))}`);
  return (
    <figure className="legend" aria-label="Colour legend">
      <span className="legend-end under">← Cheap burgers</span>
      <div className="legend-scale">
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
      </div>
      <span className="legend-end over">Pricey burgers →</span>
      <span className="legend-nodata">
        <span style={{ background: NO_DATA }} /> No data
      </span>
    </figure>
  );
}
