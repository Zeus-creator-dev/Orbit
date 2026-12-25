"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type ComponentType, type MutableRefObject } from "react";
import dynamic from "next/dynamic";
import type { GlobeMethods, GlobeProps } from "react-globe.gl";
import type { CountryStat, Arc } from "@/app/api/elsewhere/route";

// The globe bundle pulls in Three.js/WebGL, so it must never run during SSR.
const Globe = dynamic(() => import("react-globe.gl"), {
  ssr: false,
  loading: () => <p className="py-10 text-center text-sm text-muted-foreground">Globe loading…</p>,
});

type GlobeComponent = ComponentType<GlobeProps & { ref?: MutableRefObject<GlobeMethods | undefined> }>;
const GlobeC = Globe as unknown as GlobeComponent;

export interface ElsewhereGlobeProps {
  countries: CountryStat[];
  arcs: Arc[];
  /** Fly the camera to {lat, lng} when this changes (PRD §7.2). */
  flyTo: { lat: number; lng: number } | null;
  /** ISO code of the selected country: highlighted like a hover, spin pauses. */
  selectedCode: string | null;
  onCountrySelect: (code: string) => void;
  onReturnToGlobal: () => void;
}

export interface ElsewhereGlobeHandle {
  pointOfView: (v: { lat: number; lng: number; altitude?: number }, ms?: number) => void;
}

/**
 * The Elsewhere 3D globe (PRD §7.1–§7.3): a slowly spinning off-white globe
 * with black country outlines, restrained aggregate connection arcs and a
 * camera fly-to for search. The globe is a viewer — it renders reference
 * geometry and the aggregate labels the API already computed; it never
 * plots individual users or their locations (PRD §8).
 *
 * Look: the base sphere is disabled (`showGlobe: false`); the globe is drawn
 * entirely by the off-white country polygons with charcoal outlines, so it
 * reads as an outlined globe floating on the page background.
 */
export const ElsewhereGlobe = forwardRef<ElsewhereGlobeHandle, ElsewhereGlobeProps>(
  function ElsewhereGlobe({ arcs, flyTo, selectedCode, onCountrySelect, onReturnToGlobal }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const globeRef = useRef<GlobeMethods | undefined>(undefined);
    const [dimensions, setDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
    const [hover, setHover] = useState<object | null>(null);
    const [features, setFeatures] = useState<object[]>([]);

    useImperativeHandle(ref, () => ({
      pointOfView: (v, ms) => globeRef.current?.pointOfView(v, ms),
    }));

    // Measure exact container width & height so Globe canvas centers perfectly.
    useEffect(() => {
      if (!containerRef.current) return;
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
            setDimensions({
              width: Math.floor(entry.contentRect.width),
              height: Math.floor(entry.contentRect.height),
            });
          }
        }
      });
      observer.observe(containerRef.current);
      return () => observer.disconnect();
    }, []);

    // Country polygons: one-time fetch of the committed Natural Earth 110m
    // dataset (PRD §7.1: visible continents and country boundaries).
    useEffect(() => {
      fetch("/countries.geojson")
        .then((r) => r.json())
        .then((d: { features: object[] }) => setFeatures(d.features ?? []))
        .catch(() => setFeatures([]));
    }, []);

    // Search fly-to: slow rotate + zoom toward the selected area (PRD §7.2).
    // A null flyTo resets the camera to the global view. Keyed on lat/lng so
    // a fresh object prop from the parent never re-triggers the animation.
    // Auto-rotation pauses while a country is selected, resumes on world view.
    const flyKey = flyTo ? `${flyTo.lat},${flyTo.lng}` : "world";
    useEffect(() => {
      const controls = globeRef.current?.controls();
      if (controls) {
        controls.autoRotate = flyKey === "world";
        controls.autoRotateSpeed = 0.4;
      }
      if (flyTo) {
        globeRef.current?.pointOfView({ lat: flyTo.lat, lng: flyTo.lng, altitude: 1.3 }, 2000);
      } else {
        globeRef.current?.pointOfView({ lat: 20, lng: 0, altitude: 2.2 }, 2000);
      }
    }, [flyKey]);

    const codeOf = (d: object) =>
      (d as { properties?: { ISO_A2?: string } }).properties?.ISO_A2;
    // Selected country stays raised + tinted like a hover (PRD §7.2).
    const isHighlighted = (d: object) => d === hover || (selectedCode !== null && codeOf(d) === selectedCode);

    return (
      <div ref={containerRef} className="relative h-[420px] w-full overflow-hidden rounded-3xl bg-[#F6F5F0] sm:h-[480px]">
        {dimensions.width > 0 && dimensions.height > 0 ? (
          <div className="h-full w-full">
            <GlobeC
              ref={globeRef}
              width={dimensions.width}
              height={dimensions.height}
              backgroundColor="#F6F5F0"
              showGlobe={false}
              showAtmosphere={false}
              polygonsData={features}
              polygonGeoJsonGeometry={(d) => (d as { geometry: { type: string; coordinates: number[] } }).geometry}
              polygonAltitude={(d) => (isHighlighted(d) ? 0.14 : 0.03)}
              polygonCapColor={(d) => (isHighlighted(d) ? "#E4E8DA" : "#FBFAF4")}
              polygonSideColor={() => "#E3E0D4"}
              polygonStrokeColor={() => "#242923"}
              polygonsTransitionDuration={300}
              onGlobeReady={() => {
                const controls = globeRef.current?.controls();
                if (controls) {
                  controls.autoRotate = true;
                  controls.autoRotateSpeed = 0.4;
                }
              }}
              onPolygonHover={(p) => setHover(p ?? null)}
              onPolygonClick={(p) => {
                const code = (p as { properties?: { ISO_A2?: string } } | undefined)?.properties?.ISO_A2;
                if (code && code !== "-99") onCountrySelect(code);
              }}
              arcsData={arcs}
              arcStartLat={(d) => (d as Arc).from.lat}
              arcStartLng={(d) => (d as Arc).from.lng}
              arcEndLat={(d) => (d as Arc).to.lat}
              arcEndLng={(d) => (d as Arc).to.lng}
              arcColor={() => ["#242923", "#A6B49D"]}
              arcDashLength={0.35}
              arcDashGap={0.2}
              arcDashAnimateTime={4000}
              arcAltitude={0.18}
              arcsTransitionDuration={0}
            />
          </div>
        ) : null}
        <button
          type="button"
          onClick={onReturnToGlobal}
          className="absolute bottom-3 left-3 rounded-full border border-border bg-card/90 px-3.5 py-1.5 text-xs font-medium text-foreground shadow-md transition-colors hover:bg-muted"
        >
          World view
        </button>
      </div>
    );
  }
);
