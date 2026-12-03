"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { price, STATUS } from "@/lib/constants";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "@/components/ErrorBox";
import type { Property } from "@/lib/types";
import DeleteAccount from "@/components/DeleteAccount";
import ProfileForm from "@/components/ProfileForm";
type Req = { id: string; name: string; phone: string; message: string; callback: boolean; status: "new" | "read" | "done"; created_at: string; property: { title: string } | null };
const REQ_LABEL = { new: "Nouvelle", read: "Lue", done: "Traitée" };
export default function Profil() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [mod, setMod] = useState(false);
  const [list, setList] = useState<Property[]>([]);
  const [reqs, setReqs] = useState<Req[]>([]);
  const [err, setErr] = useState<AppErr | null>(null);
  const load = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return router.push("/connexion");
    setEmail(session.user.email ?? "");
    supabase.rpc("is_moderator").then(({ data }) => setMod(data === true));
    const a = await supabase.from("properties").select("*").eq("owner_id", session.user.id).order("created_at", { ascending: false });
    if (a.error) return setErr(frError(a.error));
    setList((a.data ?? []) as Property[]);
    const b = await supabase.from("contact_requests").select("*, property:properties(title)").order("created_at", { ascending: false });
    if (b.error) return setErr(frError(b.error));
    setReqs((b.data ?? []) as unknown as Req[]);
  }, [router]);
  useEffect(() => { load(); }, [load]);
  async function patch(id: string, values: Partial<Property>) { setErr(null); const { error } = await supabase.from("properties").update(values).eq("id", id); if (error) setErr(frError(error)); else load(); }
  async function setReq(id: string, status: Req["status"]) { await supabase.from("contact_requests").update({ status }).eq("id", id); load(); }
  async function logout() { await supabase.auth.signOut(); router.push("/"); }
  return (
    <div className="wrap">
      <div className="panel"><h1>Mon profil</h1><p className="mut">{email}</p>{mod && <p><Link href="/moderation"><b>Ouvrir l’espace de modération</b></Link></p>}<button className="btn o" onClick={logout}>Déconnexion</button></div>
      <ErrorBox e={err} />
      <ProfileForm />
      <h2>Mes annonces</h2>
      {list.length === 0 && <p className="mut">Vous n’avez pas encore d’annonce. <Link href="/publier"><b>Publier une annonce</b></Link></p>}
      {list.map((p) => { const [label, cls] = STATUS[p.status]; const expired = p.status !== "closed" && !!p.expires_at && new Date(p.expires_at) < new Date(); return (
        <div className="panel" key={p.id}>
          <span className={"badge " + (expired ? "wait" : cls)}>{expired ? "Expirée" : label}</span>
          <h3 style={{ margin: "8px 0 2px" }}>{p.title}</h3><div className="mut">{price(p)} · {p.commune}</div>
          {p.status === "rejected" && p.reject_reason && <p className="err" style={{ margin: "6px 0 0" }}>Motif du refus : {p.reject_reason}. Corrigez l’annonce puis enregistrez : elle sera examinée de nouveau.</p>}
          {(p.status === "published" || p.status === "pending") && p.expires_at && <div className="mut">Valable jusqu’au {new Date(p.expires_at).toLocaleDateString("fr-FR")}</div>}
          {p.status !== "closed" && <div className="actions">
            <Link className="btn o" href={`/modifier/${p.id}`}>Modifier</Link>
            {p.status !== "rejected" && <button className="btn o" onClick={() => patch(p.id, { expires_at: new Date(Date.now() + 30 * 864e5).toISOString() })}>Renouveler 30 jours</button>}
            <button className="btn o" onClick={() => patch(p.id, { status: "closed" })}>Marquer comme louée ou vendue</button>
          </div>}
        </div>); })}
      <h2>Demandes reçues</h2>
      {reqs.length === 0 && <p className="mut">Aucune demande pour le moment.</p>}
      {reqs.map((r) => (
        <div className="panel" key={r.id}>
          <span className={"badge " + (r.status === "new" ? "wait" : r.status === "done" ? "ok" : "")}>{REQ_LABEL[r.status]}</span>
          <h3 style={{ margin: "8px 0 2px" }}>{r.name} · <a href={`tel:${r.phone}`}>{r.phone}</a></h3>
          <div className="mut">{r.property?.title ?? "Annonce"} · {new Date(r.created_at).toLocaleDateString("fr-FR")}{r.callback ? " · souhaite être rappelé(e)" : ""}</div>
          <p style={{ whiteSpace: "pre-wrap" }}>{r.message}</p>
          <div className="actions">{r.status === "new" && <button className="btn o" onClick={() => setReq(r.id, "read")}>Marquer comme lue</button>}{r.status !== "done" && <button className="btn o" onClick={() => setReq(r.id, "done")}>Marquer comme traitée</button>}</div>
        </div>
      ))}
      <DeleteAccount />
    </div>
  );
}
