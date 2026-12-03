"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "@/components/ErrorBox";
export default function Connexion() {
  const router = useRouter();
  const [signup, setSignup] = useState(false);
  const [err, setErr] = useState<AppErr | null>(null);
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr(null); setInfo("");
    const fd = new FormData(e.currentTarget);
    const creds = { email: String(fd.get("email")).trim(), password: String(fd.get("password")) };
    const r = signup ? await supabase.auth.signUp(creds) : await supabase.auth.signInWithPassword(creds);
    setBusy(false);
    if (r.error) return setErr(frError(r.error));
    if (signup && !r.data.session) return setInfo("Compte créé. Ouvrez le lien de confirmation reçu par e-mail, puis connectez-vous.");
    router.push("/profil");
  }
  return (
    <div className="wrap"><form className="panel" onSubmit={submit} style={{ maxWidth: 440, margin: "24px auto" }}>
      <h1>{signup ? "Créer un compte" : "Connexion"}</h1>
      <label>E-mail<input name="email" type="email" required autoComplete="email" /></label>
      <label>Mot de passe<input name="password" type="password" required minLength={8} autoComplete={signup ? "new-password" : "current-password"} /></label>
      {info && <p className="ok-text">{info}</p>}
      <ErrorBox e={err} />
      <div className="actions"><button className="btn" disabled={busy}>{busy ? "Patientez…" : signup ? "Créer mon compte" : "Se connecter"}</button><button type="button" className="btn o" onClick={() => setSignup(!signup)}>{signup ? "J’ai déjà un compte" : "Créer un compte"}</button></div>
      {!signup && <p style={{ marginTop: 12 }}><Link href="/mot-de-passe-oublie"><b>Mot de passe oublié ?</b></Link></p>}
    </form></div>
  );
}
