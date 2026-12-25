"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentType,
  type MutableRefObject,
} from "react";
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
  onCountrySelect: (code: string) => void;
  onReturnToGlobal: () => void;
}

export interface ElsewhereGlobeHandle {
  pointOfView: (v: { lat: number; lng: number; altitude?: number }, ms?: number) => void;
}

/**
 * The Elsewhere 3D globe (PRD §7.1–§7.3): slowly rotating earth with country
 * polygons, restrained aggregate connection arcs and a camera fly-to for
 * search. The globe is a viewer — it renders reference geometry and the
 * aggregate labels the API already computed; it never plots individual
 * users or their locations (PRD §8).
 */
export const ElsewhereGlobe = forwardRef<ElsewhereGlobeHandle, ElsewhereGlobeProps>(
  function ElsewhereGlobe({ arcs, flyTo, onCountrySelect, onReturnToGlobal }, ref) {
    const globeRef = useRef<GlobeMethods | undefined>(undefined);
    const [hover, setHover] = useState<object | null>(null);
    const [features, setFeatures] = useState<object[]>([]);
    const active = useRef(false);

    useImperativeHandle(ref, () => ({
      pointOfView: (v, ms) => globeRef.current?.pointOfView(v, ms),
    }));

    // Country polygons: one-time fetch of the committed Natural Earth 110m
    // dataset (PRD §7.1: visible continents and country boundaries).
    useEffect(() => {
      fetch("/countries.geojson")
        .then((r) => r.json())
        .then((d: { features: object[] }) => setFeatures(d.features ?? []))
        .catch(() => setFeatures([]));
    }, []);

    // Slow idle rotation (PRD §7.1); the first polygon interaction pauses it.
    useEffect(() => {
      const controls = globeRef.current?.controls();
      if (controls) {
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.3;
      }
    }, []);

    // Search fly-to: smooth rotate + zoom toward the selected area (PRD §7.2).
    // A null flyTo resets the camera to the global view.
    useEffect(() => {
      globeRef.current?.pointOfView(
        flyTo ? { lat: flyTo.lat, lng: flyTo.lng, altitude: 1.5 } : { lat: 20, lng: 0, altitude: 2.5 },
        1000
      );
    }, [flyTo]);

    const pause = useCallback(() => {
      if (active.current) return;
      active.current = true;
      const controls = globeRef.current?.controls();
      if (controls) controls.autoRotate = false;
    }, []);

    return (
      <div className="relative overflow-hidden rounded-3xl border border-border bg-[#F6F5F0] shadow-sm flex items-center justify-center p-2">
        <div className="h-[360px] w-full sm:h-[400px] flex items-center justify-center">
          <GlobeC
            ref={globeRef}
            globeImageUrl="https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
            backgroundColor="#F6F5F0"
            polygonsData={features}
            polygonGeoJsonGeometry={(d) => (d as { geometry: { type: string; coordinates: number[] } }).geometry}
            polygonAltitude={(d) => (d === hover ? 0.12 : 0.02)}
            polygonCapColor={() => "#F6F5F0"}
            polygonSideColor={() => "#A6B49D"}
            polygonStrokeColor={() => "#242923"}
            polygonsTransitionDuration={300}
            onPolygonHover={(p) => {
              pause();
              setHover(p ?? null);
            }}
            onPolygonClick={(p) => {
              pause();
              const code = (p as { properties?: { ISO_A2?: string } } | undefined)?.properties?.ISO_A2;
              if (code) onCountrySelect(code);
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
        <button
          type="button"
          onClick={onReturnToGlobal}
          className="absolute bottom-4 left-4 rounded-full border border-border bg-card/90 px-4 py-1.5 text-xs font-medium text-foreground shadow-md hover:bg-muted transition-colors"
        >
          World view
        </button>
      </div>
    );
  }
);
