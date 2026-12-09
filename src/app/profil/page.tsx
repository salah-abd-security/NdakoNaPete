"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { price, STATUS } from "@/lib/constants";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "@/components/ErrorBox";
import Avatar from "@/components/Avatar";
import PropertyCard from "@/components/PropertyCard";
import ProfileForm, { type Profile } from "@/components/ProfileForm";
import VerificationBox from "@/components/VerificationBox";
import VerifiedBadge from "@/components/VerifiedBadge";
import DeleteAccount from "@/components/DeleteAccount";
import type { Property } from "@/lib/types";
type Req = { id: string; name: string; phone: string; message: string; callback: boolean; status: "new" | "read" | "done"; created_at: string; property: { title: string } | null };
const REQ_LABEL = { new: "Nouvelle", read: "Lue", done: "Traitée" };
type Tab = "annonces" | "favoris" | "messages" | "infos";
export default function Profil() {
  const router = useRouter();
  const [uid, setUid] = useState("");
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [mod, setMod] = useState(false);
  const [list, setList] = useState<Property[]>([]);
  const [favs, setFavs] = useState<Property[]>([]);
  const [reqs, setReqs] = useState<Req[]>([]);
  const [tab, setTab] = useState<Tab>("annonces");
  const [copied, setCopied] = useState(false);
  const [err, setErr] = useState<AppErr | null>(null);
  const load = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return router.push("/connexion");
    setUid(session.user.id); setEmail(session.user.email ?? "");
    supabase.rpc("is_moderator").then(({ data }) => setMod(data === true));
    const p = await supabase.from("profiles").select("full_name,avatar_url,bio,phone,whatsapp,account_type,created_at,verified").maybeSingle();
    if (p.error) setErr(frError(p.error)); else setProfile(p.data as Profile | null);
    const a = await supabase.from("properties").select("*").eq("owner_id", session.user.id).order("created_at", { ascending: false });
    if (a.error) return setErr(frError(a.error));
    setList((a.data ?? []) as Property[]);
    const f = await supabase.from("favorites").select("property:properties(*)");
    if (!f.error) setFavs(((f.data ?? []) as unknown as { property: Property | null }[]).map((r) => r.property).filter((x): x is Property => !!x));
    const b = await supabase.from("contact_requests").select("*, property:properties(title)").order("created_at", { ascending: false });
    if (b.error) return setErr(frError(b.error));
    setReqs((b.data ?? []) as unknown as Req[]);
  }, [router]);
  useEffect(() => { load(); }, [load]);
  async function patch(id: string, values: Partial<Property>) { setErr(null); const { error } = await supabase.from("properties").update(values).eq("id", id); if (error) setErr(frError(error)); else load(); }
  async function setReq(id: string, status: Req["status"]) { await supabase.from("contact_requests").update({ status }).eq("id", id); load(); }
  async function logout() { await supabase.auth.signOut(); router.push("/"); }
  const name = profile?.full_name || email.split("@")[0] || "Mon profil";
  const now = new Date();
  const actives = list.filter((p) => p.status === "published" && new Date(p.expires_at) > now).length;
  const newMsgs = reqs.filter((r) => r.status === "new").length;
  async function shareProfile() {
    const url = `${window.location.origin}/annonceur/${uid}`;
    if (navigator.share) { navigator.share({ title: name, url }).catch(() => {}); return; }
    await navigator.clipboard.writeText(url); setCopied(true);
  }
  const TABS: [Tab, string][] = [["annonces", `Annonces (${list.length})`], ["favoris", `Favoris (${favs.length})`], ["messages", `Messages${newMsgs ? ` (${newMsgs})` : ""}`], ["infos", "Mon profil"]];
  return (
    <div className="wrap">
      <div className="pcover" />
      <div className="phead">
        <Avatar url={profile?.avatar_url} name={name} />
        <div className="pinfo">
          <h1>{name}{profile?.verified && <VerifiedBadge />}</h1>
          <span className="badge">{profile?.account_type === "agence" ? "Agent ou agence" : "Particulier"}</span>
          <div className="mut">{email}{profile?.created_at ? ` · membre depuis ${new Date(profile.created_at).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}` : ""}</div>
        </div>
      </div>
      {profile?.bio && <p style={{ margin: "12px 4px 0", whiteSpace: "pre-wrap" }}>{profile.bio}</p>}
      <div className="pstats">
        <div><b>{actives}</b><span>Annonces actives</span></div>
        <div><b>{favs.length}</b><span>Favoris</span></div>
        <div><b>{reqs.length}</b><span>Messages</span></div>
      </div>
      <div className="actions" style={{ marginTop: 0 }}>
        <Link className="btn" href="/publier">+ Publier une annonce</Link>
        <Link className="btn o" href="/tableau-de-bord">Tableau de bord</Link>
        <button className="btn o" onClick={() => setTab("infos")}>Modifier le profil</button>
        {uid && actives > 0 && <Link className="btn o" href={`/annonceur/${uid}`}>Voir ma page publique</Link>}
        {uid && actives > 0 && <button className="btn o" onClick={shareProfile}>{copied ? "Lien copié" : "Partager mon profil"}</button>}
        {mod && <Link className="btn o" href="/moderation">Modération</Link>}
      </div>
      <ErrorBox e={err} />
      <div className="tabs" role="tablist">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>

      {tab === "annonces" && <>
        {list.length === 0 && <p className="mut">Vous n’avez pas encore d’annonce. <Link href="/publier"><b>Publier une annonce</b></Link></p>}
        <div className="grid">{list.map((p) => { const [label, cls] = STATUS[p.status]; const expired = p.status !== "closed" && !!p.expires_at && new Date(p.expires_at) < now; return (
          <article className="card" key={p.id}>
            <Link href={p.status === "published" ? `/property/${p.id}` : `/modifier/${p.id}`} className="ph">{p.images[0] ? <img src={p.images[0]} alt={p.title} loading="lazy" /> : <span>Pas de photo</span>}</Link>
            <span className={"badge st " + (expired ? "wait" : cls)}>{expired ? "Expirée" : label}</span>
            <div className="cb">
              <div className="pr">{price(p)}</div><h3>{p.title}</h3><div className="mut">{p.commune}</div>
              {p.status === "rejected" && p.reject_reason && <p className="err" style={{ margin: "6px 0 0" }}>Motif du refus : {p.reject_reason}. Corrigez l’annonce puis enregistrez : elle sera examinée de nouveau.</p>}
              {(p.status === "published" || p.status === "pending") && p.expires_at && <div className="mut">Valable jusqu’au {new Date(p.expires_at).toLocaleDateString("fr-FR")}</div>}
              {p.status !== "closed" && <div className="actions" style={{ margin: "10px 0 0" }}>
                <Link className="btn o" href={`/modifier/${p.id}`}>Modifier</Link>
                {p.status !== "rejected" && <button className="btn o" onClick={() => patch(p.id, { expires_at: new Date(Date.now() + 30 * 864e5).toISOString() })}>Renouveler 30 jours</button>}
                <button className="btn o" onClick={() => patch(p.id, { status: "closed" })}>Louée ou vendue</button>
              </div>}
            </div>
          </article>); })}</div>
      </>}

      {tab === "favoris" && <>
        {favs.length === 0 && <p className="mut">Aucun favori pour le moment. Touchez le cœur sur une annonce pour la retrouver ici.</p>}
        <div className="grid">{favs.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
      </>}

      {tab === "messages" && <>
        {reqs.length === 0 && <p className="mut">Aucun message pour le moment.</p>}
        {reqs.map((r) => (
          <div className="panel" key={r.id}>
            <span className={"badge " + (r.status === "new" ? "wait" : r.status === "done" ? "ok" : "")}>{REQ_LABEL[r.status]}</span>
            <h3 style={{ margin: "8px 0 2px" }}>{r.name} · <a href={`tel:${r.phone}`}>{r.phone}</a></h3>
            <div className="mut">{r.property?.title ?? "Annonce"} · {new Date(r.created_at).toLocaleDateString("fr-FR")}{r.callback ? " · souhaite être rappelé(e)" : ""}</div>
            <p style={{ whiteSpace: "pre-wrap" }}>{r.message}</p>
            <div className="actions">{r.status === "new" && <button className="btn o" onClick={() => setReq(r.id, "read")}>Marquer comme lue</button>}{r.status !== "done" && <button className="btn o" onClick={() => setReq(r.id, "done")}>Marquer comme traitée</button>}</div>
          </div>
        ))}
      </>}

      {tab === "infos" && <>
        <ProfileForm profile={profile} onSaved={load} />
        <VerificationBox verified={!!profile?.verified} />
        <div className="actions"><button className="btn o" onClick={logout}>Déconnexion</button></div>
        <DeleteAccount />
      </>}
    </div>
  );
}
