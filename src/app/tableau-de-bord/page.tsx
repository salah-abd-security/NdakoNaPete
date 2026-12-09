"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { price, STATUS } from "@/lib/constants";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "@/components/ErrorBox";
import type { Property } from "@/lib/types";
type View = { property_id: string; day: string; views: number };
const day = (offset: number) => new Date(Date.now() - offset * 864e5).toISOString().slice(0, 10);
export default function TableauDeBord() {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [list, setList] = useState<Property[]>([]);
  const [views, setViews] = useState<View[]>([]);
  const [msgs, setMsgs] = useState<Record<string, number>>({});
  const [favs, setFavs] = useState<Record<string, number>>({});
  const [range, setRange] = useState<7 | 30>(30);
  const [err, setErr] = useState<AppErr | null>(null);
  useEffect(() => { (async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return router.push("/connexion");
    const a = await supabase.from("properties").select("*").eq("owner_id", session.user.id).order("created_at", { ascending: false });
    if (a.error) { setErr(frError(a.error)); return setLoaded(true); }
    setList((a.data ?? []) as Property[]);
    const v = await supabase.from("property_views").select("property_id,day,views").gte("day", day(29));
    if (v.error) { setErr(frError(v.error)); return setLoaded(true); }
    setViews((v.data ?? []) as View[]);
    const c = await supabase.from("contact_requests").select("property_id");
    const m: Record<string, number> = {};
    (c.data ?? []).forEach((r) => { m[r.property_id] = (m[r.property_id] ?? 0) + 1; });
    setMsgs(m);
    const f = await supabase.rpc("favorite_counts");
    const fm: Record<string, number> = {};
    ((f.data ?? []) as { property_id: string; n: number }[]).forEach((r) => { fm[r.property_id] = Number(r.n); });
    setFavs(fm);
    setLoaded(true);
  })(); }, [router]);
  const days = Array.from({ length: range }, (_, i) => day(range - 1 - i));
  const inRange = views.filter((v) => v.day >= days[0]);
  const perDay: Record<string, number> = {};
  inRange.forEach((v) => { perDay[v.day] = (perDay[v.day] ?? 0) + v.views; });
  const max = Math.max(1, ...days.map((d) => perDay[d] ?? 0));
  const perProp: Record<string, number> = {};
  inRange.forEach((v) => { perProp[v.property_id] = (perProp[v.property_id] ?? 0) + v.views; });
  const totalViews = inRange.reduce((s, v) => s + v.views, 0);
  const now = new Date();
  const actives = list.filter((p) => p.status === "published" && new Date(p.expires_at) > now).length;
  const totalMsgs = Object.values(msgs).reduce((s, n) => s + n, 0);
  const totalFavs = Object.values(favs).reduce((s, n) => s + n, 0);
  const rows = [...list].sort((a, b) => (perProp[b.id] ?? 0) - (perProp[a.id] ?? 0));
  if (!loaded) return <div className="wrap"><p className="mut" style={{ margin: "24px 0" }}>Chargement…</p></div>;
  return (
    <div className="wrap">
      <h1 style={{ marginTop: 24 }}>Tableau de bord</h1>
      <p className="mut">Les vues sont comptées une fois par visiteur et par session, hors vos propres visites. Elles servent d’indication, pas de mesure exacte.</p>
      <ErrorBox e={err} />
      <div className="actions" style={{ marginTop: 0 }}>
        <button className={"btn " + (range === 7 ? "" : "o")} onClick={() => setRange(7)}>7 jours</button>
        <button className={"btn " + (range === 30 ? "" : "o")} onClick={() => setRange(30)}>30 jours</button>
        <Link className="btn o" href="/profil">Retour au profil</Link>
      </div>
      <div className="kpis">
        <div className="kpi"><b>{totalViews}</b><span>Vues ({range} jours)</span></div>
        <div className="kpi"><b>{totalMsgs}</b><span>Messages reçus</span></div>
        <div className="kpi"><b>{totalFavs}</b><span>Favoris</span></div>
        <div className="kpi"><b>{actives}</b><span>Annonces actives</span></div>
      </div>
      <div className="panel">
        <h2 style={{ marginTop: 0 }}>Vues par jour</h2>
        <div className="bars" role="img" aria-label={`Vues par jour sur ${range} jours, ${totalViews} au total`}>
          {days.map((d) => <div key={d} className={perDay[d] ? "" : "z"} title={`${new Date(d).toLocaleDateString("fr-FR")} : ${perDay[d] ?? 0} vue(s)`} style={{ height: `${Math.max(2, ((perDay[d] ?? 0) / max) * 100)}%` }} />)}
        </div>
        <div className="mut" style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}><span>{new Date(days[0]).toLocaleDateString("fr-FR")}</span><span>Aujourd’hui</span></div>
      </div>
      <h2>Mes annonces</h2>
      {rows.length === 0 && <p className="mut">Vous n’avez pas encore d’annonce. <Link href="/publier"><b>Publier une annonce</b></Link></p>}
      {rows.map((p) => { const [label, cls] = STATUS[p.status]; return (
        <div className="panel" key={p.id} style={{ margin: "12px 0" }}>
          <span className={"badge " + cls}>{label}</span>
          <h3 style={{ margin: "8px 0 2px" }}>{p.status === "published" ? <Link href={`/property/${p.id}`}>{p.title}</Link> : p.title}</h3>
          <div className="mut">{price(p)} · {p.commune}</div>
          <div className="pstats" style={{ margin: "10px 0 0" }}>
            <div><b>{perProp[p.id] ?? 0}</b><span>Vues</span></div>
            <div><b>{msgs[p.id] ?? 0}</b><span>Messages</span></div>
            <div><b>{favs[p.id] ?? 0}</b><span>Favoris</span></div>
          </div>
        </div>); })}
    </div>
  );
}
