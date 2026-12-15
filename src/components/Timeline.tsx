import { useEffect, useState } from "react";
import { formatDate } from "../data";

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
          {isPlaying ? "❚❚" : "▶"}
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

      <div className="timeline-track">
        <output className="timeline-date" aria-live="polite">
          {formatDate(dates[index])}
        </output>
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
