"use client";
import { FormEvent, useState } from "react";
import { supabase } from "@/lib/supabase";
import { REPORT_REASONS } from "@/lib/constants";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "./ErrorBox";
export default function ReportButton({ propertyId }: { propertyId: string }) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<AppErr | null>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(null);
    const fd = new FormData(e.currentTarget);
    const { error } = await supabase.from("reports").insert({ property_id: propertyId, reason: String(fd.get("reason")), detail: String(fd.get("detail") || "").trim() || null });
    if (error) return setErr(frError(error));
    setDone(true);
  }
  if (done) return <p className="mut">Merci, votre signalement a été envoyé.</p>;
  if (!open) return <button className="btn o" onClick={() => setOpen(true)}>Signaler l’annonce</button>;
  return (
    <form className="panel" onSubmit={submit}>
      <label>Motif<select name="reason">{Object.entries(REPORT_REASONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label>Détails (facultatif)<textarea name="detail" maxLength={500} /></label>
      <ErrorBox e={err} />
      <div className="actions"><button className="btn">Envoyer le signalement</button><button type="button" className="btn o" onClick={() => setOpen(false)}>Annuler</button></div>
    </form>
  );
}
