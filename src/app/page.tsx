import Link from "next/link";
import { supabase } from "@/lib/supabase";
import PropertyCard from "@/components/PropertyCard";
import { AMENITIES, COMMUNES, TYPES, price } from "@/lib/constants";
import MapView from "@/components/MapView";
import { frError } from "@/lib/errors";
import ErrorBox from "@/components/ErrorBox";
import type { Property } from "@/lib/types";
import { HEROES, randomStart } from "@/lib/hero";
import HeroSlides from "@/components/HeroSlides";
export const dynamic = "force-dynamic";
export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  let qy = supabase.from("properties").select("*", { count: "exact" }).eq("status", "published").gt("expires_at", new Date().toISOString());
  if (sp.transaction) qy = qy.eq("transaction", sp.transaction);
  if (sp.commune) qy = qy.eq("commune", sp.commune);
  if (sp.type) qy = qy.eq("type", sp.type);
  if (Number(sp.min) > 0) qy = qy.gte("price_usd", Number(sp.min));
  if (Number(sp.max) > 0) qy = qy.lte("price_usd", Number(sp.max));
  if (Number(sp.beds) > 0) qy = qy.gte("bedrooms", Number(sp.beds));
  if (sp.eq) qy = qy.contains("amenities", [sp.eq]);
  const q = (sp.q ?? "").replace(/[%,()*\\]/g, "").trim();
  if (q) qy = qy.or(`title.ilike.%${q}%,quartier.ilike.%${q}%,repere.ilike.%${q}%`);
  const ordered = sp.sort === "prix_asc" ? qy.order("price_usd", { ascending: true }) : sp.sort === "prix_desc" ? qy.order("price_usd", { ascending: false }) : qy.order("created_at", { ascending: false });
  const mapMode = sp.vue === "carte";
  const PAGE = mapMode ? 200 : 24;
  const page = mapMode ? 1 : Math.max(1, Math.floor(Number(sp.page)) || 1);
  const { data, error, count } = await ordered.range((page - 1) * PAGE, page * PAGE - 1);
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE));
  const href = (n: number) => { const u = new URLSearchParams(); for (const [k, v] of Object.entries(sp)) if (v && k !== "page") u.set(k, v); if (n > 1) u.set("page", String(n)); const s = u.toString(); return s ? `/?${s}` : "/"; };
  const list = (data ?? []) as Property[];
  const vueHref = (v: "liste" | "carte") => { const u = new URLSearchParams(); for (const [k, val] of Object.entries(sp)) if (val && k !== "page" && k !== "vue") u.set(k, val); if (v === "carte") u.set("vue", "carte"); const q = u.toString(); return q ? `/?${q}` : "/"; };
  const mapItems = list.filter((p) => p.lat !== null && p.lng !== null).map((p) => ({ id: p.id, title: p.title, label: price(p), lat: p.lat as number, lng: p.lng as number, image: p.images[0] ?? null }));
  const noPos = list.length - mapItems.length;
  return (
    <>
      <section className="hero">
      <HeroSlides ids={HEROES} start={randomStart()} /><div className="wrap">
        <p className="greet">Bonjour</p>
        <h1>Trouvez votre logement idéal à Kinshasa</h1>
        <p className="sub">Maisons, appartements, parcelles et locaux à louer ou à acheter.</p>
        <form className="search" action="/">
          <input name="q" defaultValue={sp.q} placeholder="Commune, quartier, mot-clé…" aria-label="Rechercher" />
          <select name="transaction" defaultValue={sp.transaction ?? ""} aria-label="Location ou vente"><option value="">Location et vente</option><option value="location">Location</option><option value="vente">Vente</option></select>
          <select name="commune" defaultValue={sp.commune ?? ""} aria-label="Commune"><option value="">Toutes les communes</option>{COMMUNES.map((c) => <option key={c}>{c}</option>)}</select>
          <select name="type" defaultValue={sp.type ?? ""} aria-label="Type de bien"><option value="">Tous les types</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          <input name="max" type="number" min="0" defaultValue={sp.max} placeholder="Prix max ($)" aria-label="Prix maximum en dollars" />
          <button className="btn">Rechercher</button>
          <details className="more" open={!!(sp.min || sp.beds || sp.eq || sp.sort)}>
            <summary>Plus de filtres</summary>
            <div className="moregrid">
              <input name="min" type="number" min="0" defaultValue={sp.min} placeholder="Prix min ($)" aria-label="Prix minimum en dollars" />
              <input name="beds" type="number" min="0" defaultValue={sp.beds} placeholder="Chambres (min.)" aria-label="Nombre minimum de chambres" />
              <select name="eq" defaultValue={sp.eq ?? ""} aria-label="Équipement"><option value="">Tous équipements</option>{AMENITIES.map((x) => <option key={x}>{x}</option>)}</select>
              <select name="sort" defaultValue={sp.sort ?? ""} aria-label="Tri"><option value="">Plus récentes</option><option value="prix_asc">Prix croissant</option><option value="prix_desc">Prix décroissant</option></select>
            </div>
          </details>
        </form>
      </div></section>
      <div className="wrap">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <h2>Biens récents</h2>
          <div className="seg" role="group" aria-label="Affichage">
            <Link href={vueHref("liste")} aria-current={!mapMode} className={mapMode ? "" : "on"}>Liste</Link>
            <Link href={vueHref("carte")} aria-current={mapMode} className={mapMode ? "on" : ""}>Carte</Link>
          </div>
        </div>
        {error?.code === "PGRST103" ? <p className="mut">Cette page n’existe pas. <Link href={href(1)}><b>Revenir à la première page</b></Link></p> : error && <ErrorBox e={frError(error)} />}
        {!error && list.length === 0 && <p className="mut">Aucune annonce ne correspond pour le moment.</p>}
        {mapMode ? <>
          <MapView items={mapItems} />
          {list.length > 0 && noPos > 0 && <p className="mut">{noPos} annonce{noPos > 1 ? "s" : ""} sans position ne figure{noPos > 1 ? "nt" : ""} pas sur la carte. <Link href={vueHref("liste")}><b>Voir la liste</b></Link></p>}
        </> : <div className="grid">{list.map((p) => <PropertyCard key={p.id} p={p} />)}</div>}
        {!mapMode && pages > 1 && <nav className="pager" aria-label="Pagination">
          {page > 1 ? <Link className="btn o" href={href(page - 1)}>Précédent</Link> : <span />}
          <span className="mut">Page {page} sur {pages} · {count} annonces</span>
          {page < pages ? <Link className="btn o" href={href(page + 1)}>Suivant</Link> : <span />}
        </nav>}
      </div>
    </>
  );
}
