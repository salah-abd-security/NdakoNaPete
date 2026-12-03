"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "@/components/ErrorBox";
export default function MotDePasseOublie() {
  const [err, setErr] = useState<AppErr | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(null); setBusy(true);
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/nouveau-mot-de-passe` });
    setBusy(false);
    if (error) return setErr(frError(error));
    setSent(true);
  }
  return (
    <div className="wrap"><form className="panel" onSubmit={submit} style={{ maxWidth: 440, margin: "24px auto" }}>
      <h1>Mot de passe oublié</h1>
      {sent ? <p className="ok-text">Si un compte existe avec cette adresse, un e-mail contenant un lien vient de partir. Regardez aussi dans les courriers indésirables.</p> : <>
        <p className="mut">Entrez l’adresse e-mail de votre compte. Nous vous envoyons un lien pour choisir un nouveau mot de passe.</p>
        <label>E-mail<input name="email" type="email" required autoComplete="email" /></label>
        <ErrorBox e={err} />
        <div className="actions"><button className="btn" disabled={busy}>{busy ? "Envoi…" : "Envoyer le lien"}</button></div>
      </>}
      <p style={{ marginTop: 12 }}><Link href="/connexion"><b>Retour à la connexion</b></Link></p>
    </form></div>
  );
}
