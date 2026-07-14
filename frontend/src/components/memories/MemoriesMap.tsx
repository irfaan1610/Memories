import { memo, useEffect, useRef, useState } from "react";
import maplibregl, { Map as MLMap, Marker, Popup } from "maplibre-gl";
import { AlertTriangle, RefreshCw } from "lucide-react";

// Normalize a longitude into the canonical [-180, 180] range so that markers
// created by clicking on a wrapped copy of the world still land on the correct
// geographic location.
function wrapLng(lng: number): number {
  if (!Number.isFinite(lng)) return 0;
  return ((((lng + 180) % 360) + 360) % 360) - 180;
}
function isValidLatLng(lat: unknown, lng: unknown): lat is number {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90
  );
}

import type { Story } from "@/lib/memories-api";
import { truncate } from "@/lib/memories-api";

interface MemoriesMapProps {
  stories: Story[];
  activeStoryId: number | null;
  onMarkerClick: (story: Story) => void;
  onMarkerHover: (story: Story | null) => void;
  onMapClick: (lat: number, lng: number) => void;
  registerFocus?: (fn: (story: Story) => void) => void;
}

// Free CARTO dark-matter vector style — no key required.
const STYLE_URL = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

function createMarkerEl(): HTMLDivElement {
  const wrap = document.createElement("div");
  wrap.className = "memory-marker";
  // Do NOT set inline `position` here — MapLibre requires the marker element
  // to remain `position: absolute` (set in memory-marker CSS). An inline
  // `position: relative` would win over the stylesheet and drop every marker
  // into document flow, so only the first one lands on its coordinate.
  wrap.innerHTML = `<span class="pulse"></span><div class="pin"></div>`;
  return wrap;
}

function escapeHtml(s: string | undefined): string {
  if (!s) return "";
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default memo(function MemoriesMap({
  stories,
  activeStoryId,
  onMarkerClick,
  onMarkerHover,
  onMapClick,
  registerFocus,
}: MemoriesMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MLMap | null>(null);
  const markersRef = useRef<Record<number, Marker>>({});
  const popupsRef = useRef<Record<number, Popup>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [tileError, setTileError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Keep the latest handlers in refs so the marker-sync effect does NOT
  // re-run every parent render (which was thrashing on every keystroke).
  const onMarkerClickRef = useRef(onMarkerClick);
  const onMarkerHoverRef = useRef(onMarkerHover);
  const onMapClickRef = useRef(onMapClick);
  useEffect(() => {
    onMarkerClickRef.current = onMarkerClick;
    onMarkerHoverRef.current = onMarkerHover;
    onMapClickRef.current = onMapClick;
  }, [onMarkerClick, onMarkerHover, onMapClick]);




  // Init once (re-runs on manual retry via reloadKey)
  useEffect(() => {
    if (!containerRef.current) return;

    setIsLoading(true);
    setTileError(null);

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: STYLE_URL,
      center: [10, 25],
      zoom: 0.8,
      minZoom: 0.6,
      maxZoom: 19,
      attributionControl: { compact: true },
      cooperativeGestures: false,
      renderWorldCopies: true,
      dragRotate: false,
      pitchWithRotate: false,
      touchZoomRotate: true,
      fadeDuration: 250,
    });

    map.scrollZoom.setWheelZoomRate(1 / 220);
    map.scrollZoom.setZoomRate(1 / 120);

    map.addControl(
      new maplibregl.NavigationControl({ visualizePitch: false, showCompass: false }),
      "top-right",
    );

    // Fit the whole world into view once the map has sized itself so every
    // country is visible regardless of viewport dimensions.
    const fitWorld = () => {
      map.fitBounds(
        [
          [-170, -58],
          [180, 78],
        ],
        { padding: 20, duration: 0, linear: true },
      );
    };
    map.once("load", fitWorld);


    const onLoad = () => setIsLoading(false);
    const onStyleData = () => {
      if (map.isStyleLoaded()) setIsLoading(false);
    };
    const onError = (e: { error?: Error & { status?: number } }) => {
      const err = e?.error;
      const status = err && "status" in err ? err.status : undefined;
      // Ignore transient per-tile 404s; only surface style/network failures.
      if (!status || status >= 500 || status === 0) {
        setTileError(err?.message || "Unable to load map tiles. Check your connection.");
      }
    };

    map.on("load", onLoad);
    map.on("styledata", onStyleData);
    map.on("error", onError);

    mapRef.current = map;

    registerFocus?.((story: Story) => {
      if (!isValidLatLng(story.latitude, story.longitude)) return;
      map.flyTo({
        center: [wrapLng(story.longitude as number), story.latitude as number],
        zoom: 11,
        speed: 1.4,
        curve: 1.6,
        essential: true,
      });
      const popup = popupsRef.current[story.id];
      const marker = markersRef.current[story.id];
      if (popup && marker && !popup.isOpen()) {
        marker.togglePopup();
      }
    });

    // Attach map click via ref-backed handler so we don't re-bind on every render.
    const clickHandler = (e: maplibregl.MapMouseEvent) => {
      onMapClickRef.current(e.lngLat.lat, wrapLng(e.lngLat.lng));
    };
    map.on("click", clickHandler);

    return () => {
      map.off("click", clickHandler);
      map.off("load", onLoad);
      map.off("styledata", onStyleData);
      map.off("error", onError);
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
      popupsRef.current = {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey]);

  // Sync markers (depends ONLY on stories; handlers are read from refs).
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const visibleIds = new Set(stories.map((s) => s.id));

    // Remove stale
    Object.entries(markersRef.current).forEach(([id, m]) => {
      const numId = Number(id);
      if (!visibleIds.has(numId)) {
        m.remove();
        delete markersRef.current[numId];
        delete popupsRef.current[numId];
      }
    });

    // Add new
    stories.forEach((story) => {
      if (!isValidLatLng(story.latitude, story.longitude)) return;
      if (markersRef.current[story.id]) return;

      const el = createMarkerEl();

      const popup = new maplibregl.Popup({
        offset: 44,
        closeButton: true,
        maxWidth: "260px",
        className: "memories-popup",
      }).setHTML(
        `<div style="min-width:200px">
           <strong style="font-size:14px;color:var(--foreground)">${escapeHtml(story.title)}</strong>
           <div style="font-size:12px;color:var(--muted-foreground);margin-top:6px;line-height:1.5">
             ${escapeHtml(truncate(story.content, 120))}
           </div>
           ${
             story.tags
               ? `<div style="margin-top:8px;font-size:11px;color:var(--primary)">${escapeHtml(story.tags)}</div>`
               : ""
           }
         </div>`,
      );

      const marker = new maplibregl.Marker({ element: el, anchor: "bottom" })
        .setLngLat([wrapLng(story.longitude), story.latitude])
        .setPopup(popup)
        .addTo(map);

      el.addEventListener("mouseenter", () => onMarkerHoverRef.current(story));
      el.addEventListener("mouseleave", () => onMarkerHoverRef.current(null));
      el.addEventListener("click", (evt) => {
        evt.stopPropagation();
        onMarkerClickRef.current(story);
      });

      markersRef.current[story.id] = marker;
      popupsRef.current[story.id] = popup;
    });
  }, [stories]);

  // Highlight active marker
  useEffect(() => {
    Object.entries(markersRef.current).forEach(([id, marker]) => {
      const el = marker.getElement();
      if (!el) return;
      if (Number(id) === activeStoryId) el.classList.add("active");
      else el.classList.remove("active");
    });
  }, [activeStoryId]);

  return (
    <div className="memory-map-wrapper">
      <div
        ref={containerRef}
        className="memory-map-shell"
        aria-label="Memories world map"
        role="application"
      />

      {isLoading && !tileError && (
        <div className="memory-map-skeleton" aria-hidden="true">
          <div className="memory-map-skeleton__grid" />
          <div className="memory-map-skeleton__shimmer" />
          <div className="memory-map-skeleton__pins">
            <span style={{ top: "32%", left: "22%" }} />
            <span style={{ top: "48%", left: "58%" }} />
            <span style={{ top: "64%", left: "38%" }} />
            <span style={{ top: "28%", left: "74%" }} />
          </div>
          <div className="memory-map-skeleton__status" role="status" aria-live="polite">
            <span className="memory-map-skeleton__spinner" />
            Loading map…
          </div>
        </div>
      )}

      {tileError && (
        <div className="memory-map-error" role="alert">
          <div className="memory-map-error__icon">
            <AlertTriangle size={18} />
          </div>
          <div className="memory-map-error__body">
            <strong>Map failed to load</strong>
            <p>{tileError}</p>
          </div>
          <button
            type="button"
            className="memory-map-error__retry"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}
    </div>
  );
});

