import { useEffect, useState, type CSSProperties } from "react";
import { formatDate } from "../data";
import { Burger } from "./Burger";

interface Props {
  dates: string[];
  index: number;
  onChange: (i: number) => void;
}

const STEP_MS = 700;

export function Timeline({ dates, index, onChange }: Props) {
  const [playing, setPlaying] = useState(false);
  const last = dates.length - 1;
  const isPlaying = playing && index < last; // stops by itself at the latest survey

  useEffect(() => {
    if (!isPlaying) return;
    const t = setTimeout(() => onChange(index + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [isPlaying, index, onChange]);

  const togglePlay = () => {
    if (!isPlaying && index >= last) onChange(0); // replay from the start
    setPlaying(!isPlaying);
  };

  const firstYear = Number(dates[0].slice(0, 4));
  const lastYear = Number(dates[last].slice(0, 4));
  // Label every 5th year on the track
  const ticks = dates
    .map((d, i) => ({ year: Number(d.slice(0, 4)), i }))
    .filter((t, k, arr) => t.year % 5 === 0 && arr.findIndex((x) => x.year === t.year) === k);

  const progress = last > 0 ? index / last : 1;

  return (
    <div className="timeline">
      <div className="timeline-buttons">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onChange(Math.max(0, index - 1))}
          disabled={index === 0}
          aria-label="Previous survey"
        >
          ‹
        </button>
        <button
          type="button"
          className="play-btn"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause" : "Play through history"}
        >
          {isPlaying ? (
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 4.5 L19 12 L7 19.5 Z" strokeWidth="2" strokeLinejoin="round" />
            </svg>
          )}
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onChange(Math.min(last, index + 1))}
          disabled={index === last}
          aria-label="Next survey"
        >
          ›
        </button>
      </div>

      <div className="timeline-track" style={{ "--progress": progress } as CSSProperties}>
        <div className="timeline-head">
          <output className="timeline-date" aria-live="polite">
            {formatDate(dates[index])}
          </output>
          <span className="timeline-count">{dates.length} surveys since {firstYear}</span>
        </div>
        <div className="range-wrap">
          <div className="range-rail" aria-hidden="true">
            <span className="range-fill" />
          </div>
          <input
            type="range"
            className="burger-range"
            min={0}
            max={last}
            step={1}
            value={index}
            onChange={(e) => {
              setPlaying(false);
              onChange(Number(e.target.value));
            }}
            aria-label="Survey date"
            aria-valuetext={formatDate(dates[index])}
          />
          <span className={`range-burger ${isPlaying ? "wobble" : ""}`} aria-hidden="true">
            <Burger width={40} detail="simple" />
          </span>
        </div>
        <div className="timeline-ticks" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t.year} style={{ left: `${(t.i / last) * 100}%` }}>
              {t.year}
            </span>
          ))}
        </div>
      </div>
      <span className="sr-only">
        Surveys from {firstYear} to {lastYear}
      </span>
    </div>
  );
}
