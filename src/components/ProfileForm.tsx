"use client";
import { FormEvent, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "./ErrorBox";
type P = { full_name: string | null; phone: string | null; whatsapp: string | null; account_type: string };
export default function ProfileForm() {
  const [p, setP] = useState<P | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [err, setErr] = useState<AppErr | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { (async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const { data, error } = await supabase.from("profiles").select("full_name,phone,whatsapp,account_type").maybeSingle();
    if (error) setErr(frError(error)); else setP(data as P | null);
    setLoaded(true);
  })(); }, []);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(null); setSaved(false);
    const fd = new FormData(e.currentTarget);
    const txt = (k: string) => String(fd.get(k) ?? "").trim() || null;
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    setBusy(true);
    const { error } = await supabase.from("profiles").upsert({ user_id: session.user.id, full_name: txt("full_name"), phone: txt("phone"), whatsapp: txt("whatsapp"), account_type: txt("account_type") ?? "particulier", updated_at: new Date().toISOString() });
    setBusy(false);
    if (error) return setErr(frError(error));
    setSaved(true);
  }
  if (!loaded) return err ? <ErrorBox e={err} /> : null;
  return (
    <form className="panel" onSubmit={save} key={p ? "p" : "n"}>
      <h2 style={{ marginTop: 0 }}>Mes informations</h2>
      <p className="mut">Ces informations sont privées. Vos numéros sont proposés automatiquement quand vous publiez une annonce.</p>
      <label>Nom complet<input name="full_name" maxLength={100} defaultValue={p?.full_name ?? ""} /></label>
      <div className="two">
        <label>Téléphone<input name="phone" type="tel" maxLength={20} placeholder="+243…" defaultValue={p?.phone ?? ""} /></label>
        <label>WhatsApp<input name="whatsapp" type="tel" maxLength={20} placeholder="+243…" defaultValue={p?.whatsapp ?? ""} /></label>
      </div>
      <label>Type de compte<select name="account_type" defaultValue={p?.account_type ?? "particulier"}><option value="particulier">Particulier</option><option value="agence">Agent ou agence</option></select></label>
      <ErrorBox e={err} />
      {saved && <p className="ok-text">Informations enregistrées.</p>}
      <div className="actions"><button className="btn" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer"}</button></div>
    </form>
  );
}
