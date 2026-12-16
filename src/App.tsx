import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Topology } from 'topojson-specification'
import worldUrl from 'world-atlas/countries-50m.json?url'
import {
  formatDate,
  loadBigMacData,
  type BigMacData,
  type Metric,
} from './data'
import { WorldMap, type HoverInfo } from './components/WorldMap'
import { Timeline } from './components/Timeline'
import { Controls, Legend } from './components/Controls'
import { Tooltip } from './components/Tooltip'
import { CountryModal } from './components/CountryModal'
import { Leaderboard } from './components/Leaderboard'
import { Explainer, Footer } from './components/Explainer'
import { Burger, BurgerLoader } from './components/Burger'

const currencyNames = new Intl.DisplayNames(['en'], { type: 'currency' })

export default function App() {
  const [data, setData] = useState<BigMacData | null>(null)
  const [topology, setTopology] = useState<Topology | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [dateIdx, setDateIdx] = useState(0)
  const [metric, setMetric] = useState<Metric>('raw')
  const [currency, setCurrency] = useState('USD')
  const [selectedIso, setSelectedIso] = useState<string | null>(null)
  const [hover, setHover] = useState<HoverInfo | null>(null)
  const [listHoverIso, setListHoverIso] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([loadBigMacData(), fetch(worldUrl).then((r) => r.json())])
      .then(([d, t]) => {
        setData(d)
        setTopology(t)
        setDateIdx(d.dates.length - 1) // open on the latest survey
      })
      .catch((e) => setError(String(e)))
  }, [])

  const currencies = useMemo(() => {
    if (!data) return []
    const latest = data.byDate.get(data.dates.at(-1)!)!
    const codes = [...new Set([...latest.values()].map((o) => o.currency))]
    const label = (code: string) => {
      let name = code
      try {
        name = currencyNames.of(code) ?? code
      } catch {
        /* unknown code */
      }
      return `${code} · ${name}`
    }
    return codes
      .sort((a, b) =>
        a === 'USD' ? -1 : b === 'USD' ? 1 : label(a).localeCompare(label(b)),
      )
      .map((code) => ({ code, label: label(code) }))
  }, [data])

  const pickDate = useCallback(
    (d: string) => data && setDateIdx(data.dates.indexOf(d)),
    [data],
  )
  const closePanel = useCallback(() => setSelectedIso(null), [])

  if (error) {
    return (
      <div className="center-screen">
        <p>Something went wrong loading the burgers: {error}</p>
      </div>
    )
  }
  if (!data || !topology) {
    return (
      <div className="center-screen">
        <BurgerLoader />
      </div>
    )
  }

  const date = data.dates[dateIdx]
  const survey = data.byDate.get(date)!
  const hoveredIso = hover?.iso ?? listHoverIso

  return (
    <>
      <header className="site-header">
        <h1 className="logo">
          <Burger width={72} />
          <span>
            Big Mac <span className="logo-accent">Big Map</span>
          </span>
        </h1>
        <p className="tagline">
          Which currencies are over or undervalued? Measured in burgers, since
          2000.
        </p>
      </header>

      <main>
        <Explainer />

        <section className="map-card card" aria-labelledby="map-title">
          <div className="map-card-head">
            <h2 id="map-title">Burger prices vs. the US dollar</h2>
            <p className="map-hint">
              Hover a country for a quick look · click it for the full story ·
              scroll or pinch to zoom
            </p>
          </div>
          <Controls
            metric={metric}
            onMetric={setMetric}
            currency={currency}
            currencies={currencies}
            onCurrency={setCurrency}
            surveyLabel={formatDate(date)}
            surveyCount={survey.size}
          />
          <div className="map-frame">
            <WorldMap
              topology={topology}
              date={date}
              survey={survey}
              metric={metric}
              selectedIso={selectedIso}
              hoveredIso={hoveredIso}
              onHover={setHover}
              onSelect={setSelectedIso}
            />
          </div>
          <Legend />
          <Timeline dates={data.dates} index={dateIdx} onChange={setDateIdx} />
        </section>

        <Leaderboard
          survey={survey}
          metric={metric}
          currency={currency}
          selectedIso={selectedIso}
          hoveredIso={hoveredIso}
          onSelect={setSelectedIso}
          onHover={setListHoverIso}
        />
      </main>

      <Footer latest={formatDate(data.dates.at(-1)!)} />

      {hover && !selectedIso && survey.has(hover.iso) && (
        <Tooltip
          hover={hover}
          survey={survey}
          metric={metric}
          currency={currency}
        />
      )}

      {selectedIso && (
        <CountryModal
          iso={selectedIso}
          data={data}
          date={date}
          metric={metric}
          currency={currency}
          onClose={closePanel}
          onPickDate={pickDate}
        />
      )}
    </>
  )
}
