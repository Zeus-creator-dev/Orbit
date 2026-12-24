/**
 * Explainable matching heuristic (PRD §6):
 *
 *   M = 0.50·I + 0.30·A + 0.20·P
 *
 * Each component is normalised 0..1. Location is a filter, never a score.
 * P folds in skill relevance; project overlap is reserved (no shared-project
 * structure yet) — see the limitation note on Find Your Orbit.
 */

export interface MatchInput {
  ownInterests: string[];
  ownAmbitions: string[];
  ownSkills: string[];
  sharedInterests: string[];
  sharedAmbitions: string[];
  sharedSkills: string[];
  targetSkills: string[];
}

export interface MatchResult {
  /** 0..1 composite score. */
  score: number;
  /** Per-component normalised values (for debugging / transparency). */
  i: number;
  a: number;
  p: number;
}

/** Overlap of two sets. */
function overlap(a: string[], b: string[]): number {
  const bs = new Set(b);
  return a.filter((x) => bs.has(x)).length;
}

/** Normalised interest overlap: shared / own (0 if the caller has none). */
export function interestRatio(own: string[], shared: string[]): number {
  if (!own.length) return 0;
  return overlap(own, shared) / own.length;
}

/** Normalised ambition overlap: shared / own (0 if the caller has none). */
export function ambitionRatio(own: string[], shared: string[]): number {
  if (!own.length) return 0;
  return overlap(own, shared) / own.length;
}

/** Skill relevance: Jaccard overlap of the two skill sets (0..1). */
export function skillRatio(own: string[], target: string[]): number {
  if (!own.length || !target.length) return 0;
  const a = new Set(own);
  const b = new Set(target);
  let inter = 0;
  for (const x of a) if (b.has(x)) inter += 1;
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 0 : inter / union;
}

export function matchScore(input: MatchInput): MatchResult {
  const i = interestRatio(input.ownInterests, input.sharedInterests);
  const a = ambitionRatio(input.ownAmbitions, input.sharedAmbitions);
  const p = skillRatio(input.ownSkills, input.targetSkills);
  const score = 0.5 * i + 0.3 * a + 0.2 * p;
  return { score: Math.round(score * 1000) / 1000, i, a, p };
}

/**
 * A short, human "why recommended" line. Returns the single strongest signal
 * (most shared items first), or null when nothing is shared.
 */
export function buildReason(
  sharedInterests: string[],
  sharedAmbitions: string[],
  sharedSkills: string[],
): string | null {
  const top = [
    { list: sharedInterests, label: "interests" },
    { list: sharedAmbitions, label: "ambitions" },
    { list: sharedSkills, label: "skills" },
  ].sort((x, y) => y.list.length - x.list.length);

  const strongest = top.find((t) => t.list.length > 0);
  if (!strongest || !strongest.list.length) return null;
  const names = strongest.list.slice(0, 2).join(" and ");
  if (strongest.list.length > 2) return `You both love ${names} + more`;
  return `You both like ${names}`;
}
