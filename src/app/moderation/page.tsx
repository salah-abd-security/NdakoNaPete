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
  const [tab, setTab] = useState<"pending" | "reports">("pending");
  const [pending, setPending] = useState<Property[]>([]);
  const [reps, setReps] = useState<Rep[]>([]);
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
  if (state === "load") return <div className="wrap"><p className="mut" style={{ margin: "24px 0" }}>Chargement…</p></div>;
  if (state === "deny") return <div className="wrap"><div className="panel" style={{ margin: "24px auto", maxWidth: 560 }}><h1>Modération</h1><p>Cet espace est réservé à l’équipe de modération.</p><ErrorBox e={err} /><Link className="btn o" href="/">Retour à l’accueil</Link></div></div>;
  return (
    <div className="wrap">
      <h1 style={{ marginTop: 24 }}>Modération</h1>
      <div className="actions" style={{ marginTop: 0 }}>
        <button className={"btn " + (tab === "pending" ? "" : "o")} onClick={() => setTab("pending")}>À valider ({pending.length})</button>
        <button className={"btn " + (tab === "reports" ? "" : "o")} onClick={() => setTab("reports")}>Signalements ({reps.length})</button>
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
    </div>
  );
}
