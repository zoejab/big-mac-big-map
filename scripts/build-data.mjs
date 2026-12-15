// Fetches The Economist's Big Mac index CSV and writes a compact JSON file
// the app loads at runtime. Run with `npm run data`.
//
// Source: https://github.com/TheEconomist/big-mac-data (MIT licensed)

import { csvParse } from "d3";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE_URL =
  "https://raw.githubusercontent.com/TheEconomist/big-mac-data/master/output-data/big-mac-full-index.csv";
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../public/data/bigmac.json");

// The source spells a few names inconsistently across years.
const NAME_FIXES = { UAE: "United Arab Emirates", Britain: "United Kingdom" };

const num = (v) => {
  if (v === undefined || v === "" || v === "NA") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const round = (v, dp) => (v === null ? null : Number(v.toFixed(dp)));

async function main() {
  const res = await fetch(SOURCE_URL);
  if (!res.ok) throw new Error(`Fetch failed: ${res.status} ${res.statusText}`);
  const rows = csvParse(await res.text());
  if (rows.length < 100) throw new Error(`Suspiciously few rows (${rows.length}), aborting`);

  const countries = {};
  const byDate = {};

  for (const r of rows) {
    const iso = r.iso_a3;
    const date = r.date;
    const localPrice = num(r.local_price);
    const dollarEx = num(r.dollar_ex);
    const dollarPrice = num(r.dollar_price);
    if (!iso || !date || localPrice === null || dollarEx === null || dollarPrice === null) continue;

    // Later rows overwrite earlier ones, so the newest name/currency wins.
    countries[iso] = { name: NAME_FIXES[r.name] ?? r.name, currency: r.currency_code };

    (byDate[date] ??= {})[iso] = [
      round(localPrice, 4),
      round(dollarEx, 6),
      round(dollarPrice, 4),
      round(num(r.USD_raw), 5),
      round(num(r.USD_adjusted), 5),
    ];
  }

  const dates = Object.keys(byDate).sort();
  const data = {
    source: "https://github.com/TheEconomist/big-mac-data",
    columns: ["localPrice", "dollarEx", "dollarPrice", "usdRaw", "usdAdjusted"],
    dates,
    countries,
    rows: byDate,
  };

  // Only rewrite when the data itself changed, so scheduled runs that find
  // nothing new leave the repo untouched.
  const next = JSON.stringify(data);
  const prev = await readFile(OUT, "utf8").catch(() => null);
  if (prev === next) {
    console.log(`No change (${dates.length} surveys, latest ${dates.at(-1)})`);
    return;
  }
  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, next);
  console.log(
    `Wrote ${OUT}: ${dates.length} surveys, ${Object.keys(countries).length} countries, latest ${dates.at(-1)}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
