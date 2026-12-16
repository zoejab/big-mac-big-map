import { useEffect, useState } from "react";

const STEPS = [
  {
    title: "Same burger everywhere",
    body: "A Big Mac is made to the same recipe in about 70 countries, so its price makes a handy yardstick.",
  },
  {
    title: "Convert to dollars",
    body: "Each local price is converted at the market exchange rate on the day of the survey.",
  },
  {
    title: "Compare with the US",
    body: "Cheaper than the American burger? The currency looks undervalued. Pricier? Overvalued.",
  },
];

const NARROW = "(max-width: 600px)";

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

/** "What is the Big Mac Index?" — always open on wide screens, a collapsed accordion on phones. */
export function Explainer() {
  const narrow = useMediaQuery(NARROW);
  const [open, setOpen] = useState(false);
  const showBody = !narrow || open;

  return (
    <section className={`explainer ${narrow ? "is-accordion" : ""} ${open ? "open" : ""}`} aria-labelledby="explainer-title">
      <div className="explainer-intro">
        <h2 id="explainer-title">
          {narrow ? (
            <button
              type="button"
              className="explainer-toggle"
              aria-expanded={open}
              aria-controls="explainer-body"
              onClick={() => setOpen(!open)}
            >
              <span>What is the Big Mac Index?</span>
              <span className="chevron" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </span>
            </button>
          ) : (
            "What is the Big Mac Index?"
          )}
        </h2>
        {showBody && (
          <p>
            Created by <em>The Economist</em> in 1986, it's a light-hearted way to compare currencies: if the
            same burger costs less in dollars somewhere than in the US, that currency looks undervalued.
          </p>
        )}
      </div>
      {showBody && (
        <ol className="steps" id="explainer-body">
          {STEPS.map((s, i) => (
            <li key={s.title} className="step">
              <span className="step-n" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export function Footer({ latest }: { latest: string }) {
  return (
    <footer className="site-footer">
      <p>
        Data:{" "}
        <a href="https://github.com/TheEconomist/big-mac-data" target="_blank" rel="noreferrer">
          The Economist's Big Mac index
        </a>{" "}
        (MIT licence), latest survey {latest}. Map: Natural Earth. Refreshed automatically after each release.
      </p>
      <p>
        The index is a light-hearted guide, not a precise gauge: taxes, competition and local tastes move
        burger prices too.
      </p>
      <p className="disclaimer">
        An independent portfolio project. Not affiliated with or endorsed by McDonald's or The Economist.
      </p>
    </footer>
  );
}
