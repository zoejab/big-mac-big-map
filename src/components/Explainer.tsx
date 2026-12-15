import { NeonBurger } from "./NeonBurger";

export function Explainer() {
  return (
    <section className="explainer" aria-labelledby="explainer-title">
      <h2 id="explainer-title">
        <NeonBurger size={36} face={false} /> What is the Big Mac Index?
      </h2>
      <div className="explainer-grid">
        <article>
          <h3>Burgernomics, in one bite</h3>
          <p>
            In 1986 <em>The Economist</em> invented a light-hearted way to tell whether currencies are at
            their "correct" level. It rests on <strong>purchasing-power parity</strong>: over time, exchange
            rates should drift toward the rate that makes the same basket of goods cost the same everywhere.
            Their basket has one item: a Big Mac.
          </p>
        </article>
        <article>
          <h3>Reading the map</h3>
          <p>
            If a Big Mac costs <strong>$6</strong> in the US and the equivalent of <strong>$4.50</strong> in
            another country, that country's currency looks <span className="under">25% undervalued</span>.
            If it costs $7.50, the currency looks <span className="over">25% overvalued</span>. Pink means
            pricier burgers than America; blue means cheaper.
          </p>
        </article>
        <article>
          <h3>Raw vs. GDP-adjusted</h3>
          <p>
            Burgers are naturally cheaper in poorer countries, because wages and rent are lower. The{" "}
            <strong>GDP-adjusted</strong> index compares each price with what a Big Mac <em>should</em> cost
            given the country's income per person, so it asks: is this burger cheap even for a country this
            rich?
          </p>
        </article>
        <article>
          <h3>Take it with a pinch of salt</h3>
          <p>
            Burger prices are surveyed about twice a year, and taxes, competition and local tastes all move
            them. The index was never meant as a precise gauge, but it is a remarkably good conversation
            starter about exchange rates.
          </p>
        </article>
      </div>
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
        (MIT licence), latest survey {latest}. Refreshed automatically after each release.
      </p>
      <p className="disclaimer">
        An independent portfolio project. Not affiliated with or endorsed by McDonald's or The Economist.
      </p>
    </footer>
  );
}
