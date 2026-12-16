import { useEffect, useMemo, useRef } from "react";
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
import { colorFor, textOn } from "../colors";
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

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function CountryModal({ iso, data, date, metric, currency, onClose, onPickDate }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);

  const survey = data.byDate.get(date)!;
  const o = survey.get(iso);
  const us = survey.get("USA");
  const info = data.countries[iso];

  const points = useMemo(
    () => data.dates.map((d) => ({ date: d, value: valueOf(data.byDate.get(d)!.get(iso), metric) })),
    [data, iso, metric],
  );

  // Focus the dialog itself on open (no ring on the close button for mouse users), keep Tab inside the dialog, close on Escape,
  // lock page scroll, and hand focus back to wherever it was when the dialog closes.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = [...dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0];
      const lastItem = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        e.preventDefault();
        lastItem.focus();
      } else if (!e.shiftKey && document.activeElement === lastItem) {
        e.preventDefault();
        first.focus();
      }
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [onClose]);

  const v = valueOf(o, metric);
  const fill = colorFor(v);
  const converted = o ? priceIn(o, currency, survey) : null;
  const implied = o && us ? o.localPrice / us.localPrice : null;
  const badgeWord =
    iso === "USA"
      ? "the base currency"
      : v === null
        ? "no figure"
        : Math.abs(v) < 0.05
          ? "about fair"
          : v < 0
            ? "undervalued"
            : "overvalued";

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="country-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabIndex={-1} ref={dialogRef}>
        <span className="sheet-handle" aria-hidden="true" />
        <header className="modal-head">
          <p className="modal-kicker">
            {formatDate(date)} · {metric === "raw" ? "Raw index" : "GDP-adjusted index"}
          </p>
          <button type="button" className="icon-btn close" onClick={onClose} aria-label="Close details">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </header>
        <h2 id="modal-title">{info.name}</h2>

        <div className="modal-body">
          <div className="modal-main">
            {o ? (
              <>
                <div key={iso} className="value-badge" style={{ background: fill, color: textOn(fill) }}>
                  <span className="big">{iso === "USA" ? "Base" : formatPct(v)}</span>
                  <span className="unit">{badgeWord}</span>
                </div>
                <p className="modal-verdict">{verdict(o, metric)}</p>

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
                        <dt>Market rate</dt>
                        <dd>
                          {o.dollarEx.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                          <small> {o.currency}/$</small>
                        </dd>
                      </div>
                      <div>
                        <dt title="The exchange rate that would make a Big Mac cost the same in both countries">
                          Burger parity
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
              <p className="modal-verdict">Not surveyed in {formatDate(date)}.</p>
            )}
          </div>

          {iso !== "USA" && (
            <div className="modal-chart">
              <h3 className="panel-subhead">Valuation over time</h3>
              <HistoryChart
                points={points}
                currentDate={date}
                onPickDate={onPickDate}
                label={`${info.name}: ${metric} Big Mac index against the US dollar over time`}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
