// The Big Mac Big Map burger: flat colours with a bold black outline, like a sticker.
// `detail` drops the small bits (seeds, cheese drip) at small sizes so it stays crisp.

interface BurgerProps {
  width?: number;
  detail?: "full" | "simple";
  className?: string;
  label?: string;
}

export function Burger({ width = 64, detail = "full", className = "", label }: BurgerProps) {
  // Thicker strokes at small sizes keep the outline visible.
  const sw = width >= 90 ? 2.2 : width >= 56 ? 2.8 : 3.4;
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  return (
    <svg
      className={`burger ${className}`}
      width={width}
      height={(width * 56) / 64}
      viewBox="0 0 64 56"
      strokeLinejoin="round"
      stroke="#000"
      strokeWidth={sw}
      {...a11y}
    >
      <path d="M6 45 H58 V48 C58 52 55 54 51 54 H13 C9 54 6 52 6 48 Z" fill="#EDA54A" />
      <rect x="4" y="35" width="56" height="10" rx="5" fill="#7A4529" />
      {detail === "full" ? (
        <path d="M5 30 H59 V35 H46 L42 40 L38 35 H5 Z" fill="#F7C948" />
      ) : null}
      <path d="M4 29 Q9 24 14 29 T24 29 T34 29 T44 29 T54 29 T60 29 L60 31 L4 31 Z" fill="#8CC152" />
      <path d="M6 25 C6 11 18 3 32 3 C46 3 58 11 58 25 Z" fill="#EDA54A" />
      {detail === "full" && (
        <g fill="#FFF3D6" stroke="none">
          <ellipse cx="22" cy="13" rx="2.2" ry="1.3" transform="rotate(-20 22 13)" />
          <ellipse cx="32" cy="9" rx="2.2" ry="1.3" />
          <ellipse cx="42" cy="13" rx="2.2" ry="1.3" transform="rotate(20 42 13)" />
          <ellipse cx="27" cy="18" rx="2.2" ry="1.3" />
          <ellipse cx="38" cy="18" rx="2.2" ry="1.3" />
        </g>
      )}
    </svg>
  );
}

/** Loading animation: the detailed burger builds itself, one layer dropping in at a time. */
export function BurgerLoader({ label = "Grilling the data…" }: { label?: string }) {
  return (
    <div className="burger-loader" role="status">
      <svg
        className="loader-burger"
        width={128}
        height={124}
        viewBox="0 -6 64 62"
        stroke="#000"
        strokeWidth={2.2}
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <g className="layer" style={{ animationDelay: "0s" }}>
          <path d="M6 45 H58 V48 C58 52 55 54 51 54 H13 C9 54 6 52 6 48 Z" fill="#EDA54A" />
        </g>
        <g className="layer" style={{ animationDelay: "0.15s" }}>
          <rect x="4" y="35" width="56" height="10" rx="5" fill="#7A4529" />
        </g>
        <g className="layer" style={{ animationDelay: "0.3s" }}>
          <path d="M5 30 H59 V35 H46 L42 40 L38 35 H5 Z" fill="#F7C948" />
        </g>
        <g className="layer" style={{ animationDelay: "0.45s" }}>
          <path d="M4 29 Q9 24 14 29 T24 29 T34 29 T44 29 T54 29 T60 29 L60 31 L4 31 Z" fill="#8CC152" />
        </g>
        <g className="layer" style={{ animationDelay: "0.6s" }}>
          <path d="M6 25 C6 11 18 3 32 3 C46 3 58 11 58 25 Z" fill="#EDA54A" />
          <g fill="#FFF3D6" stroke="none">
            <ellipse cx="22" cy="13" rx="2.2" ry="1.3" transform="rotate(-20 22 13)" />
            <ellipse cx="32" cy="9" rx="2.2" ry="1.3" />
            <ellipse cx="42" cy="13" rx="2.2" ry="1.3" transform="rotate(20 42 13)" />
            <ellipse cx="27" cy="18" rx="2.2" ry="1.3" />
            <ellipse cx="38" cy="18" rx="2.2" ry="1.3" />
          </g>
        </g>
      </svg>
      <p>{label}</p>
    </div>
  );
}
