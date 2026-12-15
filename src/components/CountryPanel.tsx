import { useEffect, useMemo, type CSSProperties } from "react";
import {
  formatDate,
  formatMoney,
  formatPct,
  priceIn,
  valueOf,
  verdict,
  type BigMacData,
  type Metric,
} from "../data";
import { colorFor } from "../colors";
import { HistoryChart } from "./HistoryChart";

interface Props {
  iso: string;
  data: BigMacData;
  date: string;
  metric: Metric;
  currency: string;
  onClose: () => void;
  onPickDate: (date: string) => void;
}

export function CountryPanel({ iso, data, date, metric, currency, onClose, onPickDate }: Props) {
  const survey = data.byDate.get(date)!;
  const o = survey.get(iso);
  const us = survey.get("USA");
  const info = data.countries[iso];

  const points = useMemo(
    () => data.dates.map((d) => ({ date: d, value: valueOf(data.byDate.get(d)!.get(iso), metric) })),
    [data, iso, metric],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const v = valueOf(o, metric);
  const converted = o ? priceIn(o, currency, survey) : null;
  const implied = o && us ? o.localPrice / us.localPrice : null;

  return (
    <aside className="country-panel" aria-label={`${info.name} details`}>
      <header className="panel-head">
        <div>
          <p className="panel-kicker">{formatDate(date)}</p>
          <h2>{info.name}</h2>
        </div>
        <button type="button" className="icon-btn close" onClick={onClose} aria-label="Close details">
          ✕
        </button>
      </header>

      {o ? (
        <>
          <div className="panel-value" style={{ "--swatch": colorFor(v) } as CSSProperties}>
            <span className="big">{iso === "USA" ? "Base" : formatPct(v)}</span>
            <span className="unit">{metric === "raw" ? "raw index vs USD" : "GDP-adjusted vs USD"}</span>
          </div>
          <p className="panel-verdict">{verdict(o, metric)}</p>

          <dl className="stat-grid">
            <div>
              <dt>Big Mac price</dt>
              <dd>{formatMoney(o.localPrice, o.currency)}</dd>
            </div>
            <div>
              <dt>In {currency}</dt>
              <dd>{converted !== null ? formatMoney(converted, currency) : "—"}</dd>
            </div>
            {iso !== "USA" && (
              <>
                <div>
                  <dt>Actual rate</dt>
                  <dd>
                    {o.dollarEx.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                    <small> {o.currency}/$</small>
                  </dd>
                </div>
                <div>
                  <dt title="The exchange rate that would make a Big Mac cost the same in both countries">
                    Burger-parity rate
                  </dt>
                  <dd>
                    {implied?.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                    <small> {o.currency}/$</small>
                  </dd>
                </div>
              </>
            )}
          </dl>
        </>
      ) : (
        <p className="panel-verdict">Not surveyed in {formatDate(date)}.</p>
      )}

      {iso !== "USA" && (
        <>
          <h3 className="panel-subhead">Valuation over time</h3>
          <HistoryChart
            points={points}
            currentDate={date}
            onPickDate={onPickDate}
            label={`${info.name}: ${metric} Big Mac index against the US dollar over time`}
          />
        </>
      )}
    </aside>
  );
}
