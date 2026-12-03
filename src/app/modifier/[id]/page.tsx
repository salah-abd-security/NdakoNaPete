"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "@/components/ErrorBox";
import AnnonceForm from "@/components/AnnonceForm";
import type { Property } from "@/lib/types";
export default function Modifier() {
  const { id } = useParams<{ id: string }>();
  const [p, setP] = useState<Property | null>(null);
  const [msg, setMsg] = useState("Chargement…");
  const [err, setErr] = useState<AppErr | null>(null);
  useEffect(() => { (async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return setMsg("Connectez-vous pour modifier une annonce.");
    const { data, error } = await supabase.from("properties").select("*").eq("id", id).maybeSingle();
    if (error) { setMsg(""); return setErr(frError(error)); }
    if (!data) return setMsg("Annonce introuvable.");
    if (data.owner_id !== session.user.id) return setMsg("Vous ne pouvez modifier que vos propres annonces.");
    setP(data as Property);
  })(); }, [id]);
  return <div className="wrap">{p ? <AnnonceForm initial={p} /> : <><p className="mut" style={{ margin: "24px 0" }}>{msg}</p><ErrorBox e={err} /></>}</div>;
}
