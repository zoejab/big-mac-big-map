import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import * as topojson from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, Geometry } from "geojson";
import { buildShapeLookup, valueOf, type Metric, type Observation } from "../data";
import { colorFor } from "../colors";

const W = 960;
const H = 500;
const MARKER_MAX_AREA = 40; // px² — shapes smaller than this get a clickable dot

export interface HoverInfo {
  iso: string;
  shapeName: string;
  x: number;
  y: number;
}

interface Props {
  topology: Topology;
  date: string;
  survey: Map<string, Observation>;
  metric: Metric;
  selectedIso: string | null;
  hoveredIso: string | null;
  onHover: (info: HoverInfo | null) => void;
  onSelect: (iso: string | null) => void;
}

type CountryFeature = Feature<Geometry, { name: string }> & { id: string };

export function WorldMap({ topology, date, survey, metric, selectedIso, hoveredIso, onHover, onSelect }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement>(null);
  const [markerR, setMarkerR] = useState(4);

  const { features, paths, graticule, sphere, centroids, areas } = useMemo(() => {
    const geo = topojson.feature(
      topology,
      topology.objects.countries as GeometryCollection<{ name: string }>,
    ) as unknown as { features: CountryFeature[] };
    const features = geo.features.filter((f) => f.id !== "010"); // drop Antarctica
    const projection = d3
      .geoNaturalEarth1()
      .fitExtent(
        [
          [8, 8],
          [W - 8, H - 8],
        ],
        { type: "FeatureCollection", features } as d3.GeoPermissibleObjects,
      );
    const path = d3.geoPath(projection);
    const centroids = new Map(features.map((f) => [f.id, path.centroid(f)]));
    const areas = new Map(features.map((f) => [f.id, path.area(f)]));
    return {
      features,
      paths: new Map(features.map((f) => [f, path(f) ?? ""])),
      graticule: path(d3.geoGraticule10()) ?? "",
      sphere: path({ type: "Sphere" }) ?? "",
      centroids,
      areas,
    };
  }, [topology]);

  const lookup = useMemo(() => buildShapeLookup(date), [date]);

  // Pan & zoom (mouse wheel, drag, pinch).
  useEffect(() => {
    const svg = d3.select(svgRef.current!);
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 12])
      .translateExtent([
        [0, 0],
        [W, H],
      ])
      .on("zoom", (e) => {
        d3.select(gRef.current).attr("transform", e.transform.toString());
        d3.select(gRef.current).selectAll(".marker").attr("r", 4 / Math.sqrt(e.transform.k));
      })
      .on("end", (e) => setMarkerR(4 / Math.sqrt(e.transform.k)));
    svg.call(zoom).on("dblclick.zoom", null);
    return () => {
      svg.on(".zoom", null);
    };
  }, []);

  const isoFor = (f: CountryFeature) => lookup.get(f.id) ?? null;
  const hasData = (iso: string | null) => iso !== null && valueOf(survey.get(iso), metric) !== null;

  const hover = (f: CountryFeature, e: { clientX: number; clientY: number }) => {
    const iso = isoFor(f);
    if (!iso || !survey.has(iso)) return onHover(null);
    onHover({ iso, shapeName: f.properties.name, x: e.clientX, y: e.clientY });
  };

  const highlighted = (iso: string | null) =>
    iso ? features.filter((f) => isoFor(f) === iso) : [];

  return (
    <svg
      ref={svgRef}
      className="world-map"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="World map coloured by how over- or undervalued each currency is against the US dollar"
      onClick={(e) => {
        if (e.target === svgRef.current) onSelect(null);
      }}
    >
      <defs>
        <filter id="neon-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g ref={gRef}>
        <path d={sphere} className="sphere" />
        <path d={graticule} className="graticule" />
        <g className="countries">
          {features.map((f) => {
            const iso = isoFor(f);
            const v = iso ? valueOf(survey.get(iso), metric) : null;
            const interactive = iso !== null && survey.has(iso);
            return (
              <path
                key={f.id ?? f.properties.name}
                d={paths.get(f)}
                fill={colorFor(v)}
                className={interactive ? "country has-data" : "country"}
                tabIndex={interactive ? 0 : undefined}
                role={interactive ? "button" : undefined}
                aria-label={interactive ? f.properties.name : undefined}
                onMouseMove={(e) => hover(f, e)}
                onMouseLeave={() => onHover(null)}
                onFocus={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  hover(f, { clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 });
                }}
                onBlur={() => onHover(null)}
                onClick={() => interactive && onSelect(iso)}
                onKeyDown={(e) => {
                  if (interactive && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    onSelect(iso);
                  }
                }}
              />
            );
          })}
        </g>

        {/* Dots for places too small to see or click (Hong Kong, Singapore, Bahrain…) */}
        <g className="markers">
          {features
            .filter((f) => hasData(isoFor(f)) && (areas.get(f.id) ?? 0) < MARKER_MAX_AREA)
            .map((f) => {
              const [cx, cy] = centroids.get(f.id)!;
              const iso = isoFor(f)!;
              return (
                <circle
                  key={f.id}
                  className="marker"
                  cx={cx}
                  cy={cy}
                  r={markerR}
                  fill={colorFor(valueOf(survey.get(iso), metric))}
                  onMouseMove={(e) => hover(f, e)}
                  onMouseLeave={() => onHover(null)}
                  onClick={() => onSelect(iso)}
                />
              );
            })}
        </g>

        <g className="outline hover-outline" pointerEvents="none">
          {highlighted(hoveredIso).map((f) => (
            <path key={f.id} d={paths.get(f)} />
          ))}
        </g>
        <g className="outline selected-outline" pointerEvents="none" filter="url(#neon-glow)">
          {highlighted(selectedIso).map((f) => (
            <path key={f.id} d={paths.get(f)} />
          ))}
        </g>
      </g>
    </svg>
  );
}
