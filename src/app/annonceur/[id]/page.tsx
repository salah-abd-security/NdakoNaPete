import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Avatar from "@/components/Avatar";
import PropertyCard from "@/components/PropertyCard";
import ShareButton from "@/components/ShareButton";
import ReviewBox from "@/components/ReviewBox";
import Stars from "@/components/Stars";
import VerifiedBadge from "@/components/VerifiedBadge";
import type { Property } from "@/lib/types";
export const dynamic = "force-dynamic";
type Prof = { user_id: string; full_name: string | null; avatar_url: string | null; bio: string | null; account_type: string; created_at: string; verified: boolean };
type Rev = { author_name: string | null; rating: number; comment: string | null; created_at: string };
async function load(id: string) {
  const [a, b, c, d] = await Promise.all([
    supabase.rpc("get_annonceur", { uid: id }),
    supabase.from("properties").select("*").eq("owner_id", id).eq("status", "published").gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }).limit(48),
    supabase.rpc("advertiser_rating", { uid: id }),
    supabase.from("reviews").select("author_name,rating,comment,created_at").eq("advertiser_id", id).order("created_at", { ascending: false }).limit(50),
  ]);
  const prof = ((a.data as Prof[] | null) ?? [])[0] ?? null;
  const rt = ((c.data as { avg_rating: number | null; n: number }[] | null) ?? [])[0];
  return { prof, list: (b.data ?? []) as Property[], avg: rt?.avg_rating ?? null, n: Number(rt?.n ?? 0), reviews: (d.data ?? []) as Rev[] };
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { prof, list } = await load((await params).id);
  const name = prof?.full_name || "Annonceur";
  return { title: `${name}, annonceur`, description: prof?.bio ?? `${list.length} annonce(s) à Kinshasa sur NdakoNaPete.` };
}
export default async function Annonceur({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { prof, list, avg, n, reviews } = await load(id);
  if (!prof && list.length === 0) notFound();
  const name = prof?.full_name || "Annonceur NdakoNaPete";
  return (
    <div className="wrap">
      <div className="pcover" />
      <div className="phead">
        <Avatar url={prof?.avatar_url} name={name} />
        <div className="pinfo">
          <h1>{name}{prof?.verified && <VerifiedBadge />}</h1>
          <span className="badge">{prof?.account_type === "agence" ? "Agent ou agence" : "Particulier"}</span>
          {prof?.created_at && <div className="mut">Membre depuis {new Date(prof.created_at).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</div>}
        </div>
      </div>
      {prof?.bio && <p style={{ margin: "12px 4px 0", whiteSpace: "pre-wrap" }}>{prof.bio}</p>}
      <div className="pstats">
        <div><b>{list.length}</b><span>Annonces actives</span></div>
        {n > 0 && avg !== null && <div><b>{avg} ★</b><span>{n} avis</span></div>}
      </div>
      <div className="actions" style={{ marginTop: 0 }}><ShareButton title={name} text={`${name} sur NdakoNaPete, ${list.length} annonce(s)`} /></div>
      <h2>Annonces</h2>
      {list.length === 0 && <p className="mut">Aucune annonce active pour le moment.</p>}
      <div className="grid">{list.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
      <h2>Avis{n > 0 ? ` (${n})` : ""}</h2>
      <ReviewBox advertiserId={id} />
      {reviews.length === 0 && <p className="mut">Aucun avis pour le moment.</p>}
      {reviews.map((r, i) => (
        <div className="panel" key={i} style={{ margin: "12px 0" }}>
          <Stars value={r.rating} /> <b>{r.author_name || "Utilisateur"}</b> <span className="mut">· {new Date(r.created_at).toLocaleDateString("fr-FR")}</span>
          {r.comment && <p style={{ margin: "6px 0 0", whiteSpace: "pre-wrap" }}>{r.comment}</p>}
        </div>
      ))}
    </div>
  );
}
