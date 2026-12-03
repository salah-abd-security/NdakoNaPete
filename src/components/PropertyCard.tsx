import Link from "next/link";
import FavoriteButton from "./FavoriteButton";
import { price } from "@/lib/constants";
import type { Property } from "@/lib/types";
export default function PropertyCard({ p }: { p: Property }) {
  const feats = [p.bedrooms && `${p.bedrooms} ch.`, p.bathrooms && `${p.bathrooms} sdb`, p.area_m2 && `${p.area_m2} m²`].filter(Boolean).join(" · ");
  return (
    <article className="card">
      <Link href={`/property/${p.id}`} className="ph">{p.images[0] ? <img src={p.images[0]} alt={p.title} loading="lazy" /> : <span>Pas de photo</span>}</Link>
      <FavoriteButton id={p.id} />
      <div className="cb">
        <div className="pr">{price(p)}</div>
        <Link href={`/property/${p.id}`}><h3>{p.title}</h3></Link>
        <div className="mut">{p.commune}{p.quartier ? `, ${p.quartier}` : ""}, Kinshasa</div>
        {feats && <div className="mut">{feats}</div>}
      </div>
    </article>
  );
}
