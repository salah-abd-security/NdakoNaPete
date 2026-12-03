"use client";
import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "@/components/ErrorBox";
export default function NouveauMotDePasse() {
  const router = useRouter();
  const [state, setState] = useState<"wait" | "ok" | "bad">("wait");
  const [err, setErr] = useState<AppErr | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, s) => { if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && s)) setState("ok"); });
    supabase.auth.getSession().then(({ data: { session } }) => { if (session) setState("ok"); });
    const t = setTimeout(() => setState((r) => (r === "wait" ? "bad" : r)), 4000);
    return () => { data.subscription.unsubscribe(); clearTimeout(t); };
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(null);
    const fd = new FormData(e.currentTarget);
    const pw = String(fd.get("password")), pw2 = String(fd.get("password2"));
    if (pw.length < 8) return setErr({ fr: "Le mot de passe doit avoir au moins 8 caractères.", tech: "validation" });
    if (pw !== pw2) return setErr({ fr: "Les deux mots de passe ne sont pas identiques.", tech: "validation" });
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setErr(frError(error));
    router.push("/profil");
  }
  return (
    <div className="wrap"><div className="panel" style={{ maxWidth: 440, margin: "24px auto" }}>
      <h1>Nouveau mot de passe</h1>
      {state === "wait" && <p className="mut">Vérification du lien…</p>}
      {state === "bad" && <p className="err">Ce lien n’est plus valable ou a déjà servi. <Link href="/mot-de-passe-oublie"><b>Demander un nouveau lien</b></Link></p>}
      {state === "ok" && <form onSubmit={submit}>
        <label>Nouveau mot de passe (8 caractères minimum)<input name="password" type="password" required minLength={8} autoComplete="new-password" /></label>
        <label>Confirmer le mot de passe<input name="password2" type="password" required minLength={8} autoComplete="new-password" /></label>
        <ErrorBox e={err} />
        <div className="actions"><button className="btn" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer"}</button></div>
      </form>}
    </div></div>
  );
}
