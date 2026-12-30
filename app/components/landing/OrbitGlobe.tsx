"use client";

import {
  Component,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentType,
  type ErrorInfo,
  type MutableRefObject,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import type { GlobeMethods, GlobeProps } from "react-globe.gl";

// The globe pulls in Three.js/WebGL and never runs during SSR.
const Globe = dynamic(() => import("react-globe.gl"), {
  ssr: false,
  loading: () => <GlobeSpinner />,
});

type GlobeComponent = ComponentType<
  GlobeProps & { ref?: MutableRefObject<GlobeMethods | undefined> }
>;
const GlobeC = Globe as unknown as GlobeComponent;

/**
 * Orbit's landing-page globe: the outlined, slowly-spinning Elsewhere globe
 * (off-white country polygons with charcoal outlines, PRD §7.1) re-styled for
 * the dark hero, with glowing connection points and white animated arcs that
 * link continents to signal a global community.
 *
 * Everything is demonstration data — the globe communicates "a connected
 * world" and never plots real users or their locations.
 *
 * The canvas is transparent so the globe floats over the hero's starfield
 * (no background box). Rotation is driven by the library's OrbitControls
 * (autoRotate + damping for momentum). Manual drag takes priority; the spin
 * resumes after a short idle. The spin also stops while the tab is hidden or
 * the globe is off-screen, and under reduced motion. A WebGL/texture failure
 * degrades to a static CSS globe.
 */

/** Connection points (city-level, illustrative). Never individual users. */
const POINTS: Array<{
  id: string;
  name: string;
  lat: number;
  lng: number;
  major?: boolean;
}> = [
  { id: "nyc", name: "New York", lat: 40.7, lng: -74.0 },
  { id: "sf", name: "San Francisco", lat: 37.7, lng: -122.4 },
  { id: "mx", name: "Mexico City", lat: 19.4, lng: -99.1 },
  { id: "sa", name: "São Paulo", lat: -23.5, lng: -46.6 },
  { id: "lon", name: "London", lat: 51.5, lng: -0.1, major: true },
  { id: "ber", name: "Berlin", lat: 52.5, lng: 13.4 },
  { id: "nai", name: "Nairobi", lat: -1.3, lng: 36.8, major: true },
  { id: "mu", name: "Mumbai", lat: 19.1, lng: 72.9, major: true },
  { id: "sgp", name: "Singapore", lat: 1.35, lng: 103.8 },
  { id: "tok", name: "Tokyo", lat: 35.7, lng: 139.7, major: true },
  { id: "syd", name: "Sydney", lat: -33.9, lng: 151.2 },
];

/** Curved connection lines between the points above (illustrative). */
const ARCS = [
  { source: "lon", target: "nyc" },
  { source: "lon", target: "nai" },
  { source: "nai", target: "syd" },
  { source: "tok", target: "syd" },
  { source: "tok", target: "mu" },
  { source: "sf", target: "mu" },
  { source: "sa", target: "mx" },
  { source: "ber", target: "mu" },
];

const byId = (id: string) => POINTS.find((p) => p.id === id)!;
const arcData = ARCS.map((a) => {
  const s = byId(a.source);
  const t = byId(a.target);
  return { startLat: s.lat, startLng: s.lng, endLat: t.lat, endLng: t.lng };
});

export interface OrbitGlobeProps {
  className?: string;
  /** Lower-powered devices: drop arc animation and point resolution. */
  quality?: "high" | "low";
}

export interface OrbitGlobeHandle {
  /** Spin the camera to a region. */
  focus: (lat: number, lng: number, ms?: number) => void;
}

export const OrbitGlobe = forwardRef<OrbitGlobeHandle, OrbitGlobeProps>(
  function OrbitGlobe({ className, quality = "high" }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const globeRef = useRef<GlobeMethods | undefined>(undefined);
    const [dims, setDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
    const [features, setFeatures] = useState<object[]>([]);
    const [hoverPoly, setHoverPoly] = useState<object | null>(null);
    const [reduced, setReduced] = useState(false);

    useImperativeHandle(ref, () => ({
      focus: (lat, lng, ms = 1600) =>
        globeRef.current?.pointOfView({ lat, lng, altitude: 2.1 }, ms),
    }));

    const reducedRef = useRef(false);
    const draggingRef = useRef(false);
    const hiddenRef = useRef(false);
    const onscreenRef = useRef(true);
    // Timestamp of the last real pointer move over the canvas. The globe
    // auto-rotates, and the library re-rays the last pointer position every
    // frame — so without this gate, continents sweep under a *stationary*
    // cursor and trigger hover (countries raise with no user intent). Hover
    // state is only accepted while/just after the pointer is actually moving.
    const pointerMoveAt = useRef(0);
    const [globeReady, setGlobeReady] = useState(false);

    // Track pointer movement over the container (drives the hover gate).
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      const onMove = () => {
        pointerMoveAt.current = performance.now();
      };
      el.addEventListener("pointermove", onMove, { passive: true });
      return () => el.removeEventListener("pointermove", onMove);
    }, []);

    const hoverRecent = () => performance.now() - pointerMoveAt.current <= 300;

    // Track prefers-reduced-motion (also stops arc dash animation).
    useEffect(() => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReduced(mq.matches);
      const fn = (e: MediaQueryListEvent) => setReduced(e.matches);
      mq.addEventListener("change", fn);
      return () => mq.removeEventListener("change", fn);
    }, []);

    // Measure the container so the canvas fills it without layout shift.
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      const ro = new ResizeObserver((entries) => {
        for (const e of entries) {
          if (e.contentRect.width > 0 && e.contentRect.height > 0)
            setDims({ w: Math.floor(e.contentRect.width), h: Math.floor(e.contentRect.height) });
        }
      });
      ro.observe(el);
      return () => ro.disconnect();
    }, []);

    // Country polygons: the same committed Natural Earth 110m dataset the
    // Elsewhere globe uses (visible continents + country boundaries).
    useEffect(() => {
      let cancelled = false;
      fetch("/countries.geojson")
        .then((r) => r.json())
        .then((d: { features: object[] }) => {
          if (!cancelled) setFeatures(d.features ?? []);
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }, []);

    // Wire interaction + spin policy onto the live OrbitControls instance.
    // Runs only when the globe instance + controls are ready (onGlobeReady),
    // a too-early run would find globeRef.current undefined and never attach
    // auto-rotate.
    useEffect(() => {
      if (!globeReady) return;
      reducedRef.current = reduced;
      const globe = globeRef.current;
      if (!globe) return;

      const controls = globe.controls();
      const idle = () =>
        reducedRef.current || draggingRef.current || hiddenRef.current || !onscreenRef.current;
      // Continuous rotation is driven by OrbitControls.autoRotate. When idle
      // (reduced-motion, mid-drag, hidden tab or off-screen) stop the spin and
      // pause the globe's own animated layers (arc dash) to save CPU/GPU. The
      // renderer loop keeps running, so the camera settles on resume.
      const sync = () => {
        const off = idle();
        controls.autoRotate = !off;
        controls.autoRotateSpeed = 0.5;
        if (off) globe.pauseAnimation();
        else globe.resumeAnimation();
      };

      // Manual drag pauses the spin; it resumes after a short idle.
      let resumeTimer: ReturnType<typeof setTimeout> | undefined;
      const onStart = () => {
        draggingRef.current = true;
        if (resumeTimer) clearTimeout(resumeTimer);
        sync();
      };
      const onEnd = () => {
        draggingRef.current = false;
        if (resumeTimer) clearTimeout(resumeTimer);
        resumeTimer = setTimeout(sync, 1200);
      };
      controls.addEventListener("start", onStart);
      controls.addEventListener("end", onEnd);

      // Stop the loop while the tab is hidden or the globe is off-screen.
      const onVis = () => {
        hiddenRef.current = document.hidden;
        sync();
      };
      document.addEventListener("visibilitychange", onVis);
      const io = new IntersectionObserver(
        (entries) => {
          onscreenRef.current = Boolean(entries[0]?.isIntersecting);
          sync();
        },
        { threshold: 0.05 }
      );
      if (containerRef.current) io.observe(containerRef.current);

      sync();

      return () => {
        if (resumeTimer) clearTimeout(resumeTimer);
        controls.removeEventListener("start", onStart);
        controls.removeEventListener("end", onEnd);
        document.removeEventListener("visibilitychange", onVis);
        io.disconnect();
      };
    }, [globeReady, reduced]);

    // Hovered polygon raises + tints, matching the Elsewhere globe.
    const isHighlighted = (d: object) => d === hoverPoly;

    return (
      <div
        ref={containerRef}
        className={"relative w-full select-none h-[280px] sm:h-[480px] lg:h-[680px] " + (className ?? "")}
        role="img"
        aria-label="A spinning 3D globe of Earth with connection lines linking cities across the world. Drag to rotate."
      >
        <GlobeErrorBoundary>
          {dims.w > 0 && dims.h > 0 ? (
            <GlobeC
              ref={globeRef}
              width={dims.w}
              height={dims.h}
              backgroundColor="rgba(0,0,0,0)"
              showGlobe={false}
              showAtmosphere={false}
              // Outlined country polygons (Elsewhere look).
              polygonsData={features}
              polygonGeoJsonGeometry={(d) =>
                (d as { geometry: { type: string; coordinates: number[] } }).geometry
              }
              polygonAltitude={(d) => (isHighlighted(d) ? 0.14 : 0.03)}
              polygonCapColor={(d) => (isHighlighted(d) ? "#DCE7DE" : "#FBFAF4")}
              polygonSideColor={() => "#E3E0D4"}
              polygonStrokeColor={() => "#000000"}
              polygonsTransitionDuration={300}
              onPolygonHover={(p) =>
                // Only lift a country when the pointer is actually moving over
                // it — a stationary cursor while the globe spins must not
                // raise continents (root cause of "countries rise without hover").
                setHoverPoly(hoverRecent() ? ((p as object | null) ?? null) : null)
              }
              // Connection points.
              pointsData={POINTS}
              pointLat={(d) => (d as { lat: number }).lat}
              pointLng={(d) => (d as { lng: number }).lng}
              pointColor={(d) =>
                ((d as { major?: boolean }).major ? "rgba(36,41,35,0.9)" : "rgba(36,41,35,0.45)")
              }
              pointRadius={(d) => ((d as { major?: boolean }).major ? 0.026 : 0.014)}
              pointAltitude={(d) => ((d as { major?: boolean }).major ? 0.028 : 0.02)}
              pointResolution={quality === "high" ? 40 : 16}
              pointsTransitionDuration={300}
              // Connection arcs — charcoal reads against the off-white continents.
              arcsData={arcData}
              arcStartLat={(d) => (d as { startLat: number }).startLat}
              arcStartLng={(d) => (d as { startLng: number }).startLng}
              arcEndLat={(d) => (d as { endLat: number }).endLat}
              arcEndLng={(d) => (d as { endLng: number }).endLng}
              arcColor={() => "rgba(0,0,0,0.75)"}
              arcStroke={1}
              arcAltitude={0.12}
              arcDashLength={quality === "high" && !reduced ? 4 : 0}
              arcDashGap={quality === "high" && !reduced ? 2.4 : 0}
              arcDashAnimateTime={quality === "high" && !reduced ? 5000 : 0}
              arcsTransitionDuration={0}
              onGlobeReady={() => {
                const c = globeRef.current?.controls();
                // A marketing hero must not trap the page scroll — drop wheel
                // zoom so the cursor can scroll past the globe freely.
                if (c) c.enableZoom = false;
                setGlobeReady(true);
              }}
            />
          ) : (
            <GlobeSpinner />
          )}
        </GlobeErrorBoundary>
      </div>
    );
  }
);

function GlobeSpinner() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-1 w-16 animate-pulse motion-reduce:animate-none rounded-full bg-white/25" />
    </div>
  );
}

/** Catches WebGL/texture crashes and swaps in a static CSS globe. */
class GlobeErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(_error: Error, _info: ErrorInfo) {
    /* log-only */
  }
  render() {
    if (this.state.failed) return <FallbackGlobe />;
    return this.props.children;
  }
}

/** Static, intentional fallback for a WebGL failure — on the dark hero. */
function FallbackGlobe() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div
        aria-hidden="true"
        className="relative h-56 w-56 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 35% 32%, rgba(251,250,244,0.14) 0%, rgba(251,250,244,0.05) 45%, transparent 72%)",
        }}
      />
    </div>
  );
}

