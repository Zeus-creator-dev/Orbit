import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import { aggregateLabel, centroidFor } from "@/lib/geo";

export const runtime = "nodejs";

export interface CountryStat {
  code: string;
  label: string;
  kind: "hidden" | "active" | "rounded";
  centroid: [number, number] | null;
}

export interface Arc {
  from: { code: string; lat: number; lng: number };
  to: { code: string; lat: number; lng: number };
  weight: number;
}

/**
 * GET /api/elsewhere
 *
 * Aggregated globe statistics for Elsewhere (PRD §7.1, §8, ELSE-01/03/06).
 *
 * Counts come from the `geo_aggregate()` RPC (008): a security-definer,
 * viewer-independent aggregate over eligible global orbiters. The exact
 * numbers never leave this file — the response carries only the PRD §8
 * display labels (suppressed / "Active" / rounded-to-5) plus camera
 * centroids, which are fixed reference data, not user locations.
 *
 * Arcs are deterministic aggregate connection lines between the largest
 * countries (PRD §7.3): they suggest global relationships, never
 * individual routes or live activity.
 */
export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    type Row = { country_code: string; orbiters: number | string };
    const { data: rows, error } = await supabase.rpc("geo_aggregate");
    if (error) {
      console.error("globe aggregate read failed", error);
      return NextResponse.json({ error: "Failed to load globe statistics" }, { status: 500 });
    }

    const stats: Array<{ code: string; count: number; centroid: [number, number] | null }> = (
      (rows ?? []) as Row[]
    ).map((r) => ({
      code: String(r.country_code).toUpperCase(),
      count: Number(r.orbiters),
      centroid: null,
    }));
    for (const s of stats) {
      s.centroid = centroidFor(s.code);
    }

    const countries: CountryStat[] = stats.map((s) => {
      const a = aggregateLabel(s.count);
      return { code: s.code, label: a.label, kind: a.kind, centroid: s.centroid };
    });

    // PRD §7.3: a few restrained aggregate arcs between the largest
    // countries. Deterministic: pair by geometric mean of the two counts,
    // never more than 8 arcs, and only between countries with centroids.
    const withCentroid = stats
      .filter((s) => s.centroid !== null)
      .sort((a, b) => b.count - a.count)
      .slice(0, 12);
    const pairs: Array<{ a: (typeof withCentroid)[number]; b: (typeof withCentroid)[number]; w: number }> = [];
    for (let i = 0; i < withCentroid.length; i++) {
      for (let j = i + 1; j < withCentroid.length; j++) {
        pairs.push({ a: withCentroid[i], b: withCentroid[j], w: Math.sqrt(withCentroid[i].count * withCentroid[j].count) });
      }
    }
    pairs.sort((x, y) => y.w - x.w);
    const top = pairs.slice(0, 8);
    const maxW = top.length ? Math.max(1, top[0].w) : 1;
    const arcs: Arc[] = top.map((p) => ({
      from: { code: p.a.code, lat: p.a.centroid![0], lng: p.a.centroid![1] },
      to: { code: p.b.code, lat: p.b.centroid![0], lng: p.b.centroid![1] },
      weight: Math.min(1, p.w / maxW),
    }));

    return NextResponse.json({ countries, arcs });
  } catch (error) {
    console.error("elsewhere aggregate failed", error);
    return NextResponse.json({ error: "Failed to load globe statistics" }, { status: 500 });
  }
}
