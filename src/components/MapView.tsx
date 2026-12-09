"use client";
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type { Map as LMap } from "leaflet";
import { KIN_CENTER, TILE_ATTR, TILE_URL } from "@/lib/map";
export type MapItem = { id: string; title: string; label: string; lat: number; lng: number; image: string | null };
export default function MapView({ items, height = 480 }: { items: MapItem[]; height?: number }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LMap | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    let dead = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (dead || !el.current) return;
      const m = L.map(el.current, { scrollWheelZoom: false }).setView(KIN_CENTER, 12);
      map.current = m;
      L.tileLayer(TILE_URL, { maxZoom: 19, attribution: TILE_ATTR }).addTo(m);
      const pts: [number, number][] = [];
      items.forEach((it) => {
        const icon = L.divIcon({ className: "pinwrap", html: `<span class="pricepin">${it.label.replace(/[<>&]/g, "")}</span>`, iconSize: [0, 0] });
        const box = document.createElement("div");
        box.className = "mappop";
        if (it.image) { const img = document.createElement("img"); img.src = it.image; img.alt = ""; box.appendChild(img); }
        const t = document.createElement("strong"); t.textContent = it.title; box.appendChild(t);
        const a = document.createElement("a"); a.href = `/property/${it.id}`; a.textContent = "Voir la fiche"; box.appendChild(a);
        L.marker([it.lat, it.lng], { icon }).addTo(m).bindPopup(box);
        pts.push([it.lat, it.lng]);
      });
      if (pts.length > 1) m.fitBounds(pts, { padding: [40, 40], maxZoom: 15 });
      else if (pts.length === 1) m.setView(pts[0], 15);
    })();
    return () => { dead = true; map.current?.remove(); map.current = null; };
  }, [items]);
  function locate() {
    if (!navigator.geolocation) return setMsg("Votre navigateur ne permet pas la géolocalisation.");
    setMsg("Recherche de votre position…");
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const L = (await import("leaflet")).default;
      const m = map.current;
      if (!m) return;
      const ll: [number, number] = [pos.coords.latitude, pos.coords.longitude];
      L.circleMarker(ll, { radius: 8, color: "#fff", weight: 3, fillColor: "#184FAB", fillOpacity: 1 }).addTo(m).bindTooltip("Vous êtes ici");
      m.setView(ll, 14);
      setMsg("");
    }, () => setMsg("Position refusée ou indisponible. Autorisez la localisation dans votre navigateur."), { timeout: 10000 });
  }
  return (
    <div>
      <div className="actions" style={{ margin: "0 0 10px" }}>
        <button type="button" className="btn o" onClick={locate}>Près de moi</button>
        {msg && <span className="mut" style={{ alignSelf: "center" }}>{msg}</span>}
      </div>
      <div ref={el} className="mapbox" style={{ height }} role="region" aria-label="Carte des annonces" />
    </div>
  );
}
