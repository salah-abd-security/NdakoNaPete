"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { Map as LMap } from "leaflet";
import { TILE_ATTR, TILE_URL } from "@/lib/map";
export default function PropertyMap({ lat, lng }: { lat: number; lng: number }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LMap | null>(null);
  useEffect(() => {
    let dead = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (dead || !el.current) return;
      const m = L.map(el.current, { scrollWheelZoom: false }).setView([lat, lng], 15);
      map.current = m;
      L.tileLayer(TILE_URL, { maxZoom: 19, attribution: TILE_ATTR }).addTo(m);
      const c = L.circle([lat, lng], { radius: 200, color: "#184FAB", weight: 2, fillColor: "#184FAB", fillOpacity: 0.18 }).addTo(m);
      m.fitBounds(c.getBounds(), { padding: [24, 24] });
    })();
    return () => { dead = true; map.current?.remove(); map.current = null; };
  }, [lat, lng]);
  return <div ref={el} className="mapbox" style={{ height: 260 }} role="region" aria-label="Zone approximative du bien" />;
}
