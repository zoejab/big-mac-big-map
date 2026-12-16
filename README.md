# 🍔 Big Mac Big Map

**Which currencies are over- or undervalued? Measured in burgers, since 2000.**

An interactive world map of [The Economist's Big Mac Index](https://www.economist.com/big-mac-index), a light-hearted take on *purchasing-power parity*: if a Big Mac costs more in dollars in one country than in the US, that country's currency looks overvalued, and vice versa.

![Big Mac Big Map on desktop](docs/screenshot-desktop.png)

## Features

- **Choropleth map.** A diverging blue → mustard → crimson scale, centred on 0%, shows each currency's valuation against the US dollar. Euro-area countries share one colour.
- **Time travel.** Scrub or play through every survey from 2000 to today and watch valuations shift.
- **Raw or GDP-adjusted.** Switch between the straight burger-price comparison and the version that accounts for income levels.
- **Any display currency.** See every Big Mac price in yen, euros, pesos and more, converted with the exchange rates recorded at each survey.
- **Country drill-down.** Hover a country for a quick look; click it to open a pop-up with its price, actual vs. burger-parity exchange rate, and a valuation history chart.
- **The burger board.** Every currency ranked from priciest burger to cheapest.
- **Responsive.** Pinch to zoom on phones, where the explainer folds into an accordion and country details slide up as a bottom sheet.

| Country details | Mobile |
| --- | --- |
| ![Country details pop-up](docs/screenshot-panel.png) | ![Mobile layout](docs/screenshot-mobile.png) |

## How it works

- **Stack:** React + TypeScript + Vite, with D3 for the map projection, colour scales and charts. There is no backend; it's a static site.
- **Data pipeline:** [`scripts/build-data.mjs`](scripts/build-data.mjs) downloads The Economist's CSV and writes a compact JSON file (about 90 KB) that the app loads at runtime.
- **Automatic updates:** a GitHub Action ([`deploy.yml`](.github/workflows/deploy.yml)) runs on the 1st of February, March, August and September, shortly after the twice-yearly releases. It refreshes the data, commits only if something changed, and redeploys to GitHub Pages. It can also be run by hand from the Actions tab.

## Running locally

Requires Node 24 (see `.nvmrc`).

```bash
npm install
npm run dev      # start the dev server
npm run data     # pull the latest Big Mac data
npm run build    # production build into dist/
```

## Credits

- Data: [The Economist, Big Mac Index](https://github.com/TheEconomist/big-mac-data) (MIT licence).
- Map shapes: [Natural Earth](https://www.naturalearthdata.com/) via [world-atlas](https://github.com/topojson/world-atlas).

This is an independent project, not affiliated with or endorsed by The Economist or McDonald's. "Big Mac" is a trademark of McDonald's Corporation.
