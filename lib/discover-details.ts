/**
 * Per-target catalogue details, as returned by the `discover_target_details`
 * RPC (migration 007): catalogue NAMES (interests / ambitions / skills) and
 * the target's first public project title, already reduced server-side to
 * users that pass the discovery gate.
 */
export interface TargetDetails {
  interests: string[];
  ambitions: string[];
  skills: string[];
  projectTitle: string | null;
}

export interface DetailRow {
  target_id: string;
  kind: string;
  item: string;
}

const EMPTY: TargetDetails = {
  interests: [],
  ambitions: [],
  skills: [],
  projectTitle: null,
};

/** Group flat RPC rows into per-target detail sets. Order-preserving. */
export function groupDetails(rows: DetailRow[]): Map<string, TargetDetails> {
  const map = new Map<string, TargetDetails>();
  for (const row of rows) {
    if (!row.target_id || !row.item) continue;
    let entry = map.get(row.target_id);
    if (!entry) {
      entry = { interests: [], ambitions: [], skills: [], projectTitle: null };
      map.set(row.target_id, entry);
    }
    switch (row.kind) {
      case "interest":
        entry.interests.push(row.item);
        break;
      case "ambition":
        entry.ambitions.push(row.item);
        break;
      case "skill":
        entry.skills.push(row.item);
        break;
      case "project":
        if (entry.projectTitle === null) entry.projectTitle = row.item;
        break;
    }
  }
  return map;
}

export const emptyDetails = (): TargetDetails => ({ ...EMPTY });
