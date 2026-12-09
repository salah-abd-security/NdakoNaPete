"use client";
import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "./ErrorBox";
export default function ReviewBox({ advertiserId }: { advertiserId: string }) {
  const router = useRouter();
  const [state, setState] = useState<"load" | "anon" | "self" | "no" | "ok">("load");
  const [mine, setMine] = useState<{ rating: number; comment: string | null } | null>(null);
  const [rating, setRating] = useState(0);
  const [err, setErr] = useState<AppErr | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => { (async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return setState("anon");
    if (session.user.id === advertiserId) return setState("self");
    const c = await supabase.rpc("can_review", { adv: advertiserId });
    if (c.error) { setErr(frError(c.error)); return setState("no"); }
    if (c.data !== true) return setState("no");
    const m = await supabase.from("reviews").select("rating,comment").eq("advertiser_id", advertiserId).eq("author_id", session.user.id).maybeSingle();
    if (m.data) { setMine(m.data); setRating(m.data.rating); }
    setState("ok");
  })(); }, [advertiserId]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(null); setDone(false);
    if (rating < 1) return setErr({ fr: "Choisissez une note de 1 à 5 étoiles.", tech: "validation" });
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    setBusy(true);
    const p = await supabase.from("profiles").select("full_name").maybeSingle();
    const comment = String(new FormData(e.currentTarget).get("comment") ?? "").trim() || null;
    const { error } = await supabase.from("reviews").upsert({ advertiser_id: advertiserId, author_id: session.user.id, author_name: p.data?.full_name || "Utilisateur", rating, comment, updated_at: new Date().toISOString() }, { onConflict: "advertiser_id,author_id" });
    setBusy(false);
    if (error) return setErr(frError(error));
    setMine({ rating, comment }); setDone(true); router.refresh();
  }
  async function remove() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const { error } = await supabase.from("reviews").delete().eq("advertiser_id", advertiserId).eq("author_id", session.user.id);
    if (error) return setErr(frError(error));
    setMine(null); setRating(0); router.refresh();
  }
  if (state === "load" || state === "self") return null;
  if (state === "anon") return <p className="mut"><Link href="/connexion"><b>Connectez-vous</b></Link> pour laisser un avis.</p>;
  if (state === "no") return <><p className="mut">Pour laisser un avis, écrivez d’abord à cet annonceur avec le formulaire « Écrire » d’une de ses annonces, en étant connecté.</p><ErrorBox e={err} /></>;
  return (
    <form className="panel" onSubmit={submit}>
      <h3 style={{ margin: "0 0 6px" }}>{mine ? "Modifier mon avis" : "Laisser un avis"}</h3>
      <div role="radiogroup" aria-label="Note">{[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} sur 5`} onClick={() => setRating(n)} style={{ background: "none", border: 0, fontSize: 32, minWidth: 44, minHeight: 44, cursor: "pointer", color: n <= rating ? "#FF8716" : "#DCE3F0" }}>★</button>
      ))}</div>
      <label>Commentaire (facultatif)<textarea name="comment" maxLength={500} defaultValue={mine?.comment ?? ""} placeholder="Ex. : réponse rapide, bien conforme à l’annonce." style={{ minHeight: 80 }} /></label>
      <ErrorBox e={err} />
      {done && <p className="ok-text">Avis enregistré.</p>}
      <div className="actions"><button className="btn" disabled={busy}>{busy ? "Envoi…" : "Publier mon avis"}</button>{mine && <button type="button" className="btn danger" onClick={remove}>Supprimer mon avis</button>}</div>
    </form>
  );
}
