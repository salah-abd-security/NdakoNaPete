"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { resetFavs } from "@/lib/favs";
import Logo from "./Logo";
export default function Nav() {
  const [initial, setInitial] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [mod, setMod] = useState(false);
  const path = usePathname();
  useEffect(() => {
    const loadAvatar = () => { supabase.from("profiles").select("avatar_url").maybeSingle().then(({ data }) => setAvatar(data?.avatar_url ?? null), () => {}); };
    const set = (s: Session | null) => {
      setInitial(s ? (s.user.email?.[0] ?? "?").toUpperCase() : null);
      if (!s) { setMod(false); setAvatar(null); return; }
      supabase.rpc("is_moderator").then(({ data }) => setMod(data === true));
      loadAvatar();
    };
    supabase.auth.getSession().then(({ data }) => set(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => { set(s); resetFavs(); });
    window.addEventListener("profile-updated", loadAvatar);
    return () => { data.subscription.unsubscribe(); window.removeEventListener("profile-updated", loadAvatar); };
  }, []);
  const logged = initial !== null;
  const acc = logged ? "/profil" : "/connexion";
  return (
    <>
      <header className={"hdr " + (path === "/" ? "over" : "solid")}><div className="wrap row">
        <Link href="/" aria-label="NdakoNaPete, accueil"><Logo /></Link>
        <nav className="top" aria-label="Navigation">
          <Link href="/">Accueil</Link><Link href="/favoris">Favoris</Link><Link href="/profil">Mes annonces</Link>{mod && <Link href="/moderation">Modération</Link>}
          <Link href="/publier" className="btn">+ Publier une annonce</Link>
          {logged ? <Link href="/profil" className="avatar" aria-label="Mon profil">{avatar ? <img src={avatar} alt="" /> : initial}</Link> : <Link href="/connexion">Connexion</Link>}
        </nav>
      </div></header>
      <nav className="bot" aria-label="Navigation principale"><Link href="/">Accueil</Link><Link href="/favoris">Favoris</Link><Link href="/publier" className="plus" aria-label="Publier une annonce">+</Link><Link href={acc}>{logged ? "Profil" : "Connexion"}</Link></nav>
    </>
  );
}
