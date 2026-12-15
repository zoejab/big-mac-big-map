// Loading and shaping the Big Mac data produced by scripts/build-data.mjs.

export type Metric = "raw" | "adjusted";

export interface Observation {
  iso: string;
  name: string;
  currency: string;
  localPrice: number;
  dollarEx: number; // local currency units per US dollar
  dollarPrice: number;
  usdRaw: number | null;
  usdAdjusted: number | null;
}

interface RawData {
  source: string;
  dates: string[];
  countries: Record<string, { name: string; currency: string }>;
  rows: Record<string, Record<string, [number, number, number, number | null, number | null]>>;
}

export interface BigMacData {
  dates: string[];
  countries: Record<string, { name: string; currency: string }>;
  /** date -> iso3 -> observation */
  byDate: Map<string, Map<string, Observation>>;
}

export async function loadBigMacData(): Promise<BigMacData> {
  const res = await fetch(`${import.meta.env.BASE_URL}data/bigmac.json`);
  if (!res.ok) throw new Error(`Could not load data (${res.status})`);
  const raw: RawData = await res.json();

  const byDate = new Map<string, Map<string, Observation>>();
  for (const date of raw.dates) {
    const m = new Map<string, Observation>();
    for (const [iso, [localPrice, dollarEx, dollarPrice, usdRaw, usdAdjusted]] of Object.entries(
      raw.rows[date],
    )) {
      const c = raw.countries[iso];
      m.set(iso, { iso, ...c, localPrice, dollarEx, dollarPrice, usdRaw, usdAdjusted });
    }
    byDate.set(date, m);
  }
  return { dates: raw.dates, countries: raw.countries, byDate };
}

export const valueOf = (o: Observation | undefined, metric: Metric) =>
  o ? (metric === "raw" ? o.usdRaw : o.usdAdjusted) : null;

// ---------------------------------------------------------------------------
// Map joins. world-atlas identifies countries by ISO 3166 numeric code.

const ISO3_TO_NUMERIC: Record<string, string> = {
  ARE: "784", ARG: "032", AUS: "036", AZE: "031", BHR: "048", BRA: "076", CAN: "124",
  CHE: "756", CHL: "152", CHN: "156", COL: "170", CRI: "188", CZE: "203", DNK: "208",
  EGY: "818", GBR: "826", GTM: "320", HKG: "344", HND: "340", HUN: "348", IDN: "360",
  IND: "356", ISR: "376", JOR: "400", JPN: "392", KOR: "410", KWT: "414", LBN: "422",
  LKA: "144", MDA: "498", MEX: "484", MYS: "458", NIC: "558", NOR: "578", NZL: "554",
  OMN: "512", PAK: "586", PER: "604", PHL: "608", POL: "616", QAT: "634", ROU: "642",
  RUS: "643", SAU: "682", SGP: "702", SWE: "752", THA: "764", TUR: "792", TWN: "158",
  UKR: "804", URY: "858", USA: "840", VEN: "862", VNM: "704", ZAF: "710",
};

// The index has a single "Euro area" entry (EUZ). Color each member state with
// it, but only from the year it actually adopted the euro.
const EURO_MEMBERS: [numeric: string, name: string, joined: number][] = [
  ["040", "Austria", 1999], ["056", "Belgium", 1999], ["246", "Finland", 1999],
  ["250", "France", 1999], ["276", "Germany", 1999], ["372", "Ireland", 1999],
  ["380", "Italy", 1999], ["442", "Luxembourg", 1999], ["528", "Netherlands", 1999],
  ["620", "Portugal", 1999], ["724", "Spain", 1999], ["300", "Greece", 2001],
  ["705", "Slovenia", 2007], ["196", "Cyprus", 2008], ["470", "Malta", 2008],
  ["703", "Slovakia", 2009], ["233", "Estonia", 2011], ["428", "Latvia", 2014],
  ["440", "Lithuania", 2015], ["191", "Croatia", 2023], ["100", "Bulgaria", 2026],
];

/** Which index entry (iso3) a map shape should take its color from at a given date. */
export function buildShapeLookup(date: string): Map<string, string> {
  const year = Number(date.slice(0, 4));
  const lookup = new Map<string, string>();
  for (const [iso3, numeric] of Object.entries(ISO3_TO_NUMERIC)) lookup.set(numeric, iso3);
  for (const [numeric, , joined] of EURO_MEMBERS) if (year >= joined) lookup.set(numeric, "EUZ");
  return lookup;
}

export const EURO_MEMBER_NAMES = new Map(EURO_MEMBERS.map(([n, name]) => [n, name]));

// ---------------------------------------------------------------------------
// Formatting

export const formatDate = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export const formatPct = (v: number | null) => {
  if (v === null) return "—";
  const pct = Math.round(v * 100);
  return `${pct > 0 ? "+" : ""}${pct}%`;
};

export function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: amount >= 1000 ? 0 : 2,
    }).format(amount);
  } catch {
    // Retired codes (e.g. old Venezuelan bolívar VEF) aren't known to Intl.
    return `${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${currency}`;
  }
}

/** Price of a Big Mac from `o`, expressed in `currency` using that survey's exchange rates. */
export function priceIn(o: Observation, currency: string, survey: Map<string, Observation>) {
  if (currency === "USD") return o.dollarPrice;
  const target = [...survey.values()].find((x) => x.currency === currency);
  return target ? o.dollarPrice * target.dollarEx : null;
}

export function verdict(o: Observation, metric: Metric) {
  const v = valueOf(o, metric);
  if (o.iso === "USA") return "The base currency — everything is measured against it.";
  if (v === null) return "No GDP-adjusted figure for this survey.";
  const pct = Math.abs(Math.round(v * 100));
  if (pct < 5) return `The ${o.currency} looks about fairly valued.`;
  const dir = v < 0 ? "undervalued" : "overvalued";
  return metric === "raw"
    ? `Burgers cost ${pct}% ${v < 0 ? "less" : "more"} than in the US, so the ${o.currency} looks ${pct}% ${dir}.`
    : `Allowing for income levels, the ${o.currency} looks ${pct}% ${dir}.`;
}
