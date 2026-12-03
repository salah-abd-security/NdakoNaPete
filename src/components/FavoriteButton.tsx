"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { loadFavs } from "@/lib/favs";
export default function FavoriteButton({ id }: { id: string }) {
  const [on, setOn] = useState(false);
  const router = useRouter();
  useEffect(() => { loadFavs().then((s) => setOn(s.has(id))); }, [id]);
  async function toggle() {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return router.push("/connexion");
    const favs = await loadFavs();
    if (on) { await supabase.from("favorites").delete().eq("property_id", id); favs.delete(id); }
    else { await supabase.from("favorites").insert({ property_id: id }); favs.add(id); }
    setOn(!on);
  }
  return <button className={"fav" + (on ? " on" : "")} onClick={toggle} aria-pressed={on} aria-label={on ? "Retirer des favoris" : "Ajouter aux favoris"}>{on ? "♥" : "♡"}</button>;
}
