import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { price } from "@/lib/constants";
import { frError } from "@/lib/errors";
import type { Property } from "@/lib/types";
import FavoriteButton from "@/components/FavoriteButton";
import PropertyMap from "@/components/PropertyMap";
import ContactForm from "@/components/ContactForm";
import ReportButton from "@/components/ReportButton";
import ViewTracker from "@/components/ViewTracker";
import ShareButton from "@/components/ShareButton";
import ErrorBox from "@/components/ErrorBox";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const { data } = await supabase.from("properties").select("*").eq("id", id).maybeSingle();
  if (!data) return { title: "Annonce introuvable" };
  const p = data as Property;
  const title = `${p.title} · ${price(p)}`;
  const description = `${p.type} à ${p.commune}, Kinshasa. ${p.description?.slice(0, 120) ?? ""}`.trim();
  return { title, description, openGraph: { title, description, images: p.images[0] ? [p.images[0]] : [] } };
}
export default async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data, error } = await supabase.from("properties").select("*").eq("id", id).maybeSingle();
  if (error && error.code === "22P02") notFound();
  if (error) return <div className="wrap"><div className="panel"><h1>Annonce indisponible</h1><ErrorBox e={frError(error)} /></div></div>;
  if (!data) notFound();
  const p = data as Property;
  const rt = ((await supabase.rpc("advertiser_rating", { uid: p.owner_id })).data as { avg_rating: number | null; n: number }[] | null)?.[0];
  const ann = ((await supabase.rpc("get_annonceur", { uid: p.owner_id })).data as { verified: boolean }[] | null)?.[0];
  const wa = p.whatsapp?.replace(/\D/g, "");
  const msg = encodeURIComponent(`Bonjour, je suis intéressé(e) par « ${p.title} » (${price(p)}) sur NdakoNaPete.`);
  const lines = [
    p.transaction === "location" && p.guarantee_months != null ? `Garantie locative : ${p.guarantee_months} mois` : null,
    p.charges ? `Charges : ${p.charges}` : null,
    p.min_lease_months ? `Durée minimale du bail : ${p.min_lease_months} mois` : null,
    p.floor != null ? `Étage : ${p.floor}` : null,
    p.furnished === true ? "Meublé" : p.furnished === false ? "Non meublé" : null,
  ].filter(Boolean);
  const expired = !!p.expires_at && new Date(p.expires_at) < new Date();
  return (
    <>
    {p.status === "published" && <ViewTracker id={p.id} ownerId={p.owner_id} />}
    <div className="wrap">
      <div className="panel" style={{ position: "relative" }}>
        {expired && <p className="err">Cette annonce a expiré. Elle n’apparaît plus dans les recherches.</p>}
        {p.images[0] && <img src={p.images[0]} alt={p.title} style={{ width: "100%", maxHeight: 420, objectFit: "cover", borderRadius: 12 }} />}
        <FavoriteButton id={p.id} />
        {p.images.length > 1 && <div className="thumbs">{p.images.slice(1).map((u) => <a key={u} href={u}><img src={u} alt="" /></a>)}</div>}
        <div className="pr" style={{ fontSize: 28, marginTop: 12 }}>{price(p)}</div>
        <h1 style={{ margin: "4px 0" }}>{p.title}</h1>
        <div className="mut">{p.type} · {p.commune}{p.quartier ? `, ${p.quartier}` : ""}, Kinshasa{p.repere ? ` · ${p.repere}` : ""}</div>
        <p className="mut">{[p.bedrooms && `${p.bedrooms} chambres`, p.bathrooms && `${p.bathrooms} salles de bain`, p.area_m2 && `${p.area_m2} m²`].filter(Boolean).join(" · ")}</p>
        {lines.length > 0 && <ul>{lines.map((l) => <li key={String(l)}>{l}</li>)}</ul>}
        {p.amenities?.length > 0 && <div className="chips">{p.amenities.map((a) => <span key={a} className="chip">{a}</span>)}</div>}
        {p.description && <p style={{ whiteSpace: "pre-wrap" }}>{p.description}</p>}
        <p style={{ margin: "8px 0" }}>{ann?.verified && <><span className="badge ok">✓ Annonceur vérifié</span>{" "}</>}{rt && Number(rt.n) > 0 && <>★ {rt.avg_rating} ({rt.n} avis) · </>}<Link href={`/annonceur/${p.owner_id}`}><b>Voir les autres annonces de cet annonceur</b></Link></p>
        {p.lat !== null && p.lng !== null && <div style={{ margin: "12px 0" }}><PropertyMap lat={p.lat} lng={p.lng} /><p className="mut" style={{ margin: "4px 0 0", fontSize: 13 }}>Position approximative : l’adresse exacte n’est pas affichée.</p></div>}
        <p className="mut" style={{ margin: "8px 0" }}>Publiée le {new Date(p.created_at).toLocaleDateString("fr-FR")}</p>
        <p className="warn">Ne payez rien avant d’avoir visité le bien et vérifié qui est le propriétaire.</p>
        <div className="actions">
          {p.phone && <a className="btn o" href={`tel:${p.phone}`}>Appeler</a>}
          {wa && <a className="btn" href={`https://wa.me/${wa}?text=${msg}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
          <ShareButton title={p.title} text={`${p.title}, ${price(p)}, ${p.commune}`} />
          <ReportButton propertyId={p.id} />
        </div>
      </div>
      <ContactForm propertyId={p.id} />
    </div>
    </>
  );
}
