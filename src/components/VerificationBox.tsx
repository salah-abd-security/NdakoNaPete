"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "./ErrorBox";
type Req = { id: string; status: "pending" | "approved" | "rejected"; reject_reason: string | null; created_at: string };
export default function VerificationBox({ verified }: { verified: boolean }) {
  const [last, setLast] = useState<Req | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [err, setErr] = useState<AppErr | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const { data, error } = await supabase.from("verification_requests").select("id,status,reject_reason,created_at").order("created_at", { ascending: false }).limit(1);
    if (error) setErr(frError(error)); else setLast(((data ?? [])[0] as Req | undefined) ?? null);
    setLoaded(true);
  }, []);
  useEffect(() => { load(); }, [load]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(null);
    const note = String(new FormData(e.currentTarget).get("note") ?? "").trim();
    if (note.length < 20) return setErr({ fr: "Décrivez-vous en 20 caractères au moins.", tech: "validation" });
    setBusy(true);
    const { error } = await supabase.from("verification_requests").insert({ note });
    setBusy(false);
    if (error) return setErr(frError(error));
    load();
  }
  if (!loaded) return null;
  return (
    <div className="panel">
      <h2 style={{ marginTop: 0 }}>Badge « annonceur vérifié »</h2>
      {verified ? <p className="ok-text">✓ Votre compte est vérifié. Le badge s’affiche sur votre page et sur vos fiches.</p>
        : last?.status === "pending" ? <p className="mut">Votre demande du {new Date(last.created_at).toLocaleDateString("fr-FR")} est en cours d’examen. La modération peut vous appeler ou vous écrire sur WhatsApp.</p>
        : <>
          {last?.status === "rejected" && <p className="err">Votre dernière demande a été refusée{last.reject_reason ? ` : ${last.reject_reason}` : ""}. Vous pouvez en faire une nouvelle.</p>}
          <p className="mut">Le badge rassure les visiteurs. Expliquez qui vous êtes : propriétaire du bien, agent, agence, numéro d’agrément, adresse du bureau. Aucun document n’est à envoyer sur le site pour le moment. Pensez à renseigner vos numéros dans votre profil, la modération s’en sert pour vous contacter.</p>
          <form onSubmit={submit}>
            <label>Votre présentation (20 à 500 caractères)<textarea name="note" required minLength={20} maxLength={500} style={{ minHeight: 100 }} /></label>
            <ErrorBox e={err} />
            <div className="actions"><button className="btn" disabled={busy}>{busy ? "Envoi…" : "Demander le badge"}</button></div>
          </form>
        </>}
      {(verified || last?.status === "pending") && <ErrorBox e={err} />}
    </div>
  );
}
