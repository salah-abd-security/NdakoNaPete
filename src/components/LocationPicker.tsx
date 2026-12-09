"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { Map as LMap, Marker } from "leaflet";
import { TILE_ATTR, TILE_URL } from "@/lib/map";
type Pos = [number, number];
export default function LocationPicker({ value, center, onChange }: { value: Pos | null; center: Pos; onChange: (v: Pos | null) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LMap | null>(null);
  const marker = useRef<Marker | null>(null);
  const cb = useRef(onChange);
  const first = useRef({ value, center });
  useEffect(() => { cb.current = onChange; });
  useEffect(() => {
    let dead = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (dead || !el.current) return;
      const { value: v0, center: c0 } = first.current;
      const m = L.map(el.current, { scrollWheelZoom: false }).setView(v0 ?? c0, v0 ? 16 : 13);
      map.current = m;
      L.tileLayer(TILE_URL, { maxZoom: 19, attribution: TILE_ATTR }).addTo(m);
      const icon = L.divIcon({ className: "", html: '<span class="pickdot"></span>', iconSize: [24, 24], iconAnchor: [12, 12] });
      const place = (ll: Pos) => {
        if (marker.current) marker.current.setLatLng(ll);
        else {
          const mk = L.marker(ll, { icon, draggable: true }).addTo(m);
          mk.on("dragend", () => { const p = mk.getLatLng(); cb.current([p.lat, p.lng]); });
          marker.current = mk;
        }
        cb.current(ll);
      };
      if (v0) place(v0);
      m.on("click", (e) => place([e.latlng.lat, e.latlng.lng]));
    })();
    return () => { dead = true; map.current?.remove(); map.current = null; marker.current = null; };
  }, []);
  useEffect(() => { if (!value && map.current) map.current.setView(center, 13); }, [center, value]);
  function clear() { marker.current?.remove(); marker.current = null; onChange(null); }
  return (
    <div>
      <p className="mut" style={{ margin: "4px 0 8px", fontSize: 13 }}>Touchez la carte pour placer le bien, ou déplacez le point. Le site n’affiche jamais le point exact : seule une zone d’environ 200 mètres est visible.</p>
      <div ref={el} className="mapbox" style={{ height: 280 }} role="region" aria-label="Choisir la position du bien" />
      {value && <div className="actions" style={{ margin: "8px 0 0" }}><button type="button" className="btn o" onClick={clear}>Retirer la position</button></div>}
    </div>
  );
}
