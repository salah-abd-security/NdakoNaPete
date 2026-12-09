"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "@/components/ErrorBox";
import { price, REPORT_REASONS } from "@/lib/constants";
import type { Property } from "@/lib/types";
type Rep = { id: string; reason: string; detail: string | null; created_at: string; property: Pick<Property, "id" | "title" | "status" | "commune" | "price_usd" | "transaction"> | null };
const STATE_LABEL: Record<string, string> = { pending: "en attente", published: "publiée", closed: "louée ou vendue", rejected: "refusée" };
export default function Moderation() {
  const [state, setState] = useState<"load" | "deny" | "ok">("load");
  const [tab, setTab] = useState<"pending" | "reports" | "reviews" | "verifs">("pending");
  const [pending, setPending] = useState<Property[]>([]);
  const [reps, setReps] = useState<Rep[]>([]);
  const [verifs, setVerifs] = useState<{ id: string; user_id: string; note: string; created_at: string; full_name: string | null; phone: string | null; whatsapp: string | null }[]>([]);
  const [vreasons, setVreasons] = useState<Record<string, string>>({});
  const [revs, setRevs] = useState<{ id: string; advertiser_id: string; author_name: string | null; rating: number; comment: string | null; created_at: string }[]>([]);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [err, setErr] = useState<AppErr | null>(null);
  const load = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return setState("deny");
    const m = await supabase.rpc("is_moderator");
    if (m.error) { setErr(frError(m.error)); return setState("deny"); }
    if (m.data !== true) return setState("deny");
    setState("ok");
    const a = await supabase.from("properties").select("*").eq("status", "pending").order("created_at", { ascending: true });
    if (a.error) return setErr(frError(a.error));
    setPending((a.data ?? []) as Property[]);
    const b = await supabase.from("reports").select("id,reason,detail,created_at,property:properties(id,title,status,commune,price_usd,transaction)").eq("status", "open").order("created_at", { ascending: true });
    if (b.error) return setErr(frError(b.error));
    setReps((b.data ?? []) as unknown as Rep[]);
    const c = await supabase.from("reviews").select("id,advertiser_id,author_name,rating,comment,created_at").order("created_at", { ascending: false }).limit(50);
    if (!c.error) setRevs(c.data ?? []);
    const d = await supabase.from("verification_requests").select("id,user_id,note,created_at").eq("status", "pending").order("created_at", { ascending: true });
    if (!d.error) {
      const ids = (d.data ?? []).map((r) => r.user_id);
      const pr = await supabase.from("profiles").select("user_id,full_name,phone,whatsapp").in("user_id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]);
      const m = new Map((pr.data ?? []).map((x) => [x.user_id, x]));
      setVerifs((d.data ?? []).map((r) => ({ ...r, full_name: m.get(r.user_id)?.full_name ?? null, phone: m.get(r.user_id)?.phone ?? null, whatsapp: m.get(r.user_id)?.whatsapp ?? null })));
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function setProp(id: string, values: Partial<Property>) {
    setErr(null);
    const { error } = await supabase.from("properties").update(values).eq("id", id);
    if (error) { setErr(frError(error)); return false; }
    return true;
  }
  async function publish(p: Property) {
    if (await setProp(p.id, { status: "published", reject_reason: null, expires_at: new Date(Date.now() + 30 * 864e5).toISOString() })) load();
  }
  async function refuse(p: Property) {
    const reason = (reasons[p.id] ?? "").trim();
    if (reason.length < 5) return setErr({ fr: "Indiquez le motif du refus (5 caractères au moins).", tech: "validation" });
    if (await setProp(p.id, { status: "rejected", reject_reason: reason })) load();
  }
  async function closeReport(id: string) {
    const { error } = await supabase.from("reports").update({ status: "closed" }).eq("id", id);
    if (error) setErr(frError(error)); else load();
  }
  async function hide(r: Rep) {
    if (r.property && !(await setProp(r.property.id, { status: "rejected", reject_reason: "Annonce masquée après signalement." }))) return;
    closeReport(r.id);
  }
  async function delReview(id: string) { const { error } = await supabase.from("reviews").delete().eq("id", id); if (error) setErr(frError(error)); else load(); }
  async function decide(id: string, approve: boolean) {
    const reason = (vreasons[id] ?? "").trim();
    if (!approve && reason.length < 5) return setErr({ fr: "Indiquez le motif du refus (5 caractères au moins).", tech: "validation" });
    setErr(null);
    const { error } = await supabase.rpc("decide_verification", { req: id, approve, reason: approve ? null : reason });
    if (error) setErr(frError(error)); else load();
  }
  if (state === "load") return <div className="wrap"><p className="mut" style={{ margin: "24px 0" }}>Chargement…</p></div>;
  if (state === "deny") return <div className="wrap"><div className="panel" style={{ margin: "24px auto", maxWidth: 560 }}><h1>Modération</h1><p>Cet espace est réservé à l’équipe de modération.</p><ErrorBox e={err} /><Link className="btn o" href="/">Retour à l’accueil</Link></div></div>;
  return (
    <div className="wrap">
      <h1 style={{ marginTop: 24 }}>Modération</h1>
      <div className="actions" style={{ marginTop: 0 }}>
        <button className={"btn " + (tab === "pending" ? "" : "o")} onClick={() => setTab("pending")}>À valider ({pending.length})</button>
        <button className={"btn " + (tab === "reports" ? "" : "o")} onClick={() => setTab("reports")}>Signalements ({reps.length})</button>
        <button className={"btn " + (tab === "reviews" ? "" : "o")} onClick={() => setTab("reviews")}>Avis ({revs.length})</button>
        <button className={"btn " + (tab === "verifs" ? "" : "o")} onClick={() => setTab("verifs")}>Vérifications ({verifs.length})</button>
      </div>
      <ErrorBox e={err} />
      {tab === "pending" && <>
        {pending.length === 0 && <p className="mut">Aucune annonce en attente.</p>}
        {pending.map((p) => (
          <div className="panel" key={p.id}>
            <div className="thumbs">{p.images.map((u) => <a key={u} href={u} target="_blank" rel="noopener noreferrer"><img src={u} alt="" /></a>)}</div>
            <div className="pr" style={{ marginTop: 8 }}>{price(p)}</div>
            <h3 style={{ margin: "2px 0" }}>{p.title}</h3>
            <div className="mut">{p.type} · {p.commune}{p.quartier ? `, ${p.quartier}` : ""}{p.repere ? ` · ${p.repere}` : ""}</div>
            <div className="mut">{[p.bedrooms !== null && `${p.bedrooms} ch.`, p.bathrooms !== null && `${p.bathrooms} sdb`, p.area_m2 && `${p.area_m2} m²`, p.guarantee_months !== null && `garantie ${p.guarantee_months} mois`].filter(Boolean).join(" · ")}</div>
            <div className="mut">Contact : {[p.phone, p.whatsapp && `WhatsApp ${p.whatsapp}`].filter(Boolean).join(" · ")} · déposée le {new Date(p.created_at).toLocaleDateString("fr-FR")}</div>
            {p.description && <p style={{ whiteSpace: "pre-wrap" }}>{p.description}</p>}
            <label>Motif en cas de refus<input value={reasons[p.id] ?? ""} onChange={(e) => setReasons({ ...reasons, [p.id]: e.target.value })} maxLength={300} placeholder="Ex. : photos floues, prix incohérent" /></label>
            <div className="actions"><button className="btn" onClick={() => publish(p)}>Publier</button><button className="btn danger" onClick={() => refuse(p)}>Refuser</button></div>
          </div>
        ))}
      </>}
      {tab === "reports" && <>
        {reps.length === 0 && <p className="mut">Aucun signalement ouvert.</p>}
        {reps.map((r) => (
          <div className="panel" key={r.id}>
            <span className="badge wait">{REPORT_REASONS[r.reason] ?? r.reason}</span>
            <h3 style={{ margin: "8px 0 2px" }}>{r.property?.title ?? "Annonce supprimée"}</h3>
            {r.property && <div className="mut">{price(r.property as Property)} · {r.property.commune} · {STATE_LABEL[r.property.status] ?? r.property.status}{r.property.status === "published" && <> · <Link href={`/property/${r.property.id}`} target="_blank"><b>Voir la fiche</b></Link></>}</div>}
            <div className="mut">Signalée le {new Date(r.created_at).toLocaleDateString("fr-FR")}</div>
            {r.detail && <p style={{ whiteSpace: "pre-wrap" }}>{r.detail}</p>}
            <div className="actions">
              {r.property && r.property.status !== "rejected" && <button className="btn danger" onClick={() => hide(r)}>Masquer l’annonce</button>}
              <button className="btn o" onClick={() => closeReport(r.id)}>Classer sans suite</button>
            </div>
          </div>
        ))}
      </>}
      {tab === "reviews" && <>
        {revs.length === 0 && <p className="mut">Aucun avis pour le moment.</p>}
        {revs.map((r) => (
          <div className="panel" key={r.id}>
            <b style={{ color: "#FF8716" }}>{"★".repeat(r.rating)}</b> <b>{r.author_name || "Utilisateur"}</b> <span className="mut">· {new Date(r.created_at).toLocaleDateString("fr-FR")} · <Link href={`/annonceur/${r.advertiser_id}`} target="_blank"><b>Page de l’annonceur</b></Link></span>
            {r.comment && <p style={{ whiteSpace: "pre-wrap" }}>{r.comment}</p>}
            <div className="actions"><button className="btn danger" onClick={() => delReview(r.id)}>Supprimer cet avis</button></div>
          </div>
        ))}
      </>}
      {tab === "verifs" && <>
        {verifs.length === 0 && <p className="mut">Aucune demande de badge en attente.</p>}
        {verifs.map((v) => (
          <div className="panel" key={v.id}>
            <h3 style={{ margin: "0 0 2px" }}>{v.full_name || "Sans nom"} · <Link href={`/annonceur/${v.user_id}`} target="_blank"><b>Page de l’annonceur</b></Link></h3>
            <div className="mut">Demande du {new Date(v.created_at).toLocaleDateString("fr-FR")} · {v.phone ? <a href={`tel:${v.phone}`}>{v.phone}</a> : "pas de téléphone"}{v.whatsapp ? <> · <a href={`https://wa.me/${v.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></> : ""}</div>
            <p style={{ whiteSpace: "pre-wrap" }}>{v.note}</p>
            <label>Motif en cas de refus<input value={vreasons[v.id] ?? ""} onChange={(e) => setVreasons({ ...vreasons, [v.id]: e.target.value })} maxLength={300} /></label>
            <div className="actions"><button className="btn" onClick={() => decide(v.id, true)}>Accorder le badge</button><button className="btn danger" onClick={() => decide(v.id, false)}>Refuser</button></div>
          </div>
        ))}
      </>}
    </div>
  );
}
