import { formatMoney, formatPct, priceIn, valueOf, type Metric, type Observation } from "../data";
import { colorFor } from "../colors";

interface Props {
  survey: Map<string, Observation>;
  metric: Metric;
  currency: string;
  selectedIso: string | null;
  hoveredIso: string | null;
  onSelect: (iso: string) => void;
  onHover: (iso: string | null) => void;
}

// A ranked, diverging bar list of every country in the selected survey.
// Doubles as the accessible table view of what the map shows.
export function Leaderboard({ survey, metric, currency, selectedIso, hoveredIso, onSelect, onHover }: Props) {
  const rows = [...survey.values()]
    .map((o) => ({ o, v: valueOf(o, metric) }))
    .filter((r): r is { o: Observation; v: number } => r.v !== null)
    .sort((a, b) => b.v - a.v);

  const maxAbs = Math.max(0.5, ...rows.map((r) => Math.abs(r.v)));

  return (
    <section className="leaderboard" aria-labelledby="leaderboard-title">
      <h2 id="leaderboard-title">The burger board</h2>
      <p className="section-sub">Every currency in this survey, from priciest burgers to cheapest.</p>
      <ol>
        {rows.map(({ o, v }) => {
          const width = (Math.abs(v) / maxAbs) * 50;
          const price = priceIn(o, currency, survey);
          const cls = [
            "lb-row",
            o.iso === selectedIso ? "selected" : "",
            o.iso === hoveredIso ? "hovered" : "",
          ].join(" ");
          return (
            <li key={o.iso}>
              <button
                type="button"
                className={cls}
                onClick={() => onSelect(o.iso)}
                onMouseEnter={() => onHover(o.iso)}
                onMouseLeave={() => onHover(null)}
              >
                <span className="lb-name">{o.name}</span>
                <span className="lb-bar" aria-hidden="true">
                  <span
                    style={{
                      background: colorFor(v),
                      left: v < 0 ? `${50 - width}%` : "50%",
                      width: `${Math.max(width, 0.6)}%`,
                    }}
                  />
                </span>
                <span className="lb-value">{o.iso === "USA" ? "base" : formatPct(v)}</span>
                <span className="lb-price">{price !== null ? formatMoney(price, currency) : "—"}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
