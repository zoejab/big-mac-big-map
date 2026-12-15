// A line-drawn burger, styled as a neon tube sign via CSS (see .neon-burger).
// Optional `face` gives it a little smile, because burgers deserve joy.

export function NeonBurger({ size = 64, face = true, className = "" }: { size?: number; face?: boolean; className?: string }) {
  return (
    <svg
      className={`neon-burger ${className}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* top bun */}
      <path className="bun" d="M8 28 C8 14 20 8 32 8 C44 8 56 14 56 28 Z" />
      {/* sesame seeds */}
      <g className="seeds">
        <path d="M20 16 l2 -1" />
        <path d="M30 13 l2 0" />
        <path d="M41 15 l2 1" />
        <path d="M25 21 l2 -1" />
        <path d="M37 20 l2 1" />
      </g>
      {face && (
        <g className="face">
          <circle cx="26" cy="22" r="0.6" />
          <circle cx="38" cy="22" r="0.6" />
          <path d="M29 24.5 q3 2.5 6 0" />
        </g>
      )}
      {/* lettuce */}
      <path className="lettuce" d="M6 33 q4 -4 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t4 0" />
      {/* cheese drip */}
      <path className="cheese" d="M12 37 h40 l-6 5 l-4 -3 z" />
      {/* patty */}
      <rect className="patty" x="8" y="40" width="48" height="7" rx="3.5" />
      {/* bottom bun */}
      <path className="bun" d="M8 51 h48 c0 4 -3 6 -7 6 h-34 c-4 0 -7 -2 -7 -6 z" />
    </svg>
  );
}

/** Loading spinner: burger layers drop in one at a time and stack up. */
export function BurgerLoader({ label = "Grilling the data…" }: { label?: string }) {
  return (
    <div className="burger-loader" role="status">
      <div className="stack" aria-hidden="true">
        <span className="layer l-bun-top" />
        <span className="layer l-lettuce" />
        <span className="layer l-cheese" />
        <span className="layer l-patty" />
        <span className="layer l-bun-bottom" />
      </div>
      <p>{label}</p>
    </div>
  );
}
