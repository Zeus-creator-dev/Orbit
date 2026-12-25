/**
 * Geographic aggregate display rules and country centroids (PRD §7–§8).
 *
 * The globe only ever shows aggregate activity: no individual coordinates,
 * addresses or user IDs (PRD §8). `aggregateLabel` implements the display
 * policy:
 *   - fewer than 10 eligible users:  suppress the count ("hidden")
 *   - 10–24:                         broad activity indicator ("active")
 *   - 25+:                           rounded count, to the nearest 5
 *
 * `COUNTRY_CENTROIDS` gives the globe a center point per ISO 3166-1 alpha-2
 * code. Approximate national centroids are fine — they only steer the
 * camera, they are not a claim about where any user is.
 */

export type AggregateLabelKind = "hidden" | "active" | "rounded";

export interface AggregateLabel {
  kind: AggregateLabelKind;
  label: string;
}

/** PRD §8 display policy for an aggregate user count in one geographic area. */
export function aggregateLabel(count: number): AggregateLabel {
  if (count < 10) return { kind: "hidden", label: "Too few to show" };
  if (count < 25) return { kind: "active", label: "Active" };
  // Rounding down keeps the displayed count conservative (never inflated).
  return { kind: "rounded", label: `${Math.floor(count / 5) * 5}+` };
}

/**
 * Approximate national centroids: ISO 3166-1 alpha-2 → [lat, lng].
 * One entry per code offered in lib/countries.ts.
 */
export const COUNTRY_CENTROIDS: Readonly<Record<string, [number, number]>> = {
  US: [39.8, -98.6],
  CA: [56.9, -105.7],
  GB: [55.4, -3.4],
  IE: [53.1, -8.2],
  AU: [-25.7, 134.5],
  NZ: [-41.3, 173.8],
  DE: [51.1, 10.4],
  FR: [46.6, 2.2],
  ES: [40.2, -3.7],
  IT: [41.87, 12.56],
  NL: [52.1, 5.3],
  BE: [50.6, 4.5],
  PT: [39.4, -8.2],
  AT: [47.6, 14.1],
  CH: [46.8, 8.2],
  SE: [62.8, 16.2],
  NO: [65.1, 17.0],
  DK: [55.9, 9.5],
  FI: [64.6, 26.0],
  PL: [52.1, 19.4],
  CZ: [49.7, 15.3],
  JP: [36.5, 138.3],
  KR: [36.5, 127.9],
  CN: [35.8, 104.2],
  IN: [21.3, 78.9],
  SG: [1.35, 103.8],
  MY: [4.2, 101.9],
  TH: [15.1, 101.0],
  ID: [0.8, 113.9],
  PH: [12.2, 121.8],
  VN: [15.7, 105.9],
  HK: [22.3, 114.2],
  TW: [23.7, 120.9],
  BR: [-8.5, -55.2],
  MX: [23.6, -102.5],
  AR: [-34.2, -68.3],
  CL: [-35.9, -71.6],
  CO: [2.0, -74.3],
  ZA: [-29.0, 24.7],
  ZW: [-19.0, 29.8],
  EG: [26.8, 30.1],
  NG: [9.1, 8.7],
  KE: [-0.02, 37.8],
  MA: [31.8, -5.9],
  TR: [39.0, 35.2],
  AE: [24.4, 54.4],
  SA: [24.2, 44.9],
  IL: [31.0, 34.9],
  RU: [58.0, 65.0],
};

/** Centroid for a country code, or null for codes the app does not offer. */
export function centroidFor(code: string): [number, number] | null {
  return COUNTRY_CENTROIDS[code] ?? null;
}
