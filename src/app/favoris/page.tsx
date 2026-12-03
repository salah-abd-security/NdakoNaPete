"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import PropertyCard from "@/components/PropertyCard";
import type { Property } from "@/lib/types";
export default function Favoris() {
  const [list, setList] = useState<Property[] | null>(null);
  const [logged, setLogged] = useState(true);
  useEffect(() => { (async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { setLogged(false); return setList([]); }
    const { data } = await supabase.from("favorites").select("property:properties(*)");
    setList(((data ?? []) as unknown as { property: Property | null }[]).map((r) => r.property).filter((p): p is Property => !!p));
  })(); }, []);
  return (
    <div className="wrap"><h1>Mes favoris</h1>
      {list === null && <p className="mut">Chargement…</p>}
      {!logged && <p className="mut"><Link href="/connexion"><b>Connectez-vous</b></Link> pour retrouver vos favoris.</p>}
      {logged && list?.length === 0 && <p className="mut">Aucun favori pour le moment.</p>}
      <div className="grid">{list?.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
    </div>
  );
}
