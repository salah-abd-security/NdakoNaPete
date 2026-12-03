"use client";
import { FormEvent, useState } from "react";
import { supabase } from "@/lib/supabase";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "./ErrorBox";
export default function ContactForm({ propertyId }: { propertyId: string }) {
  const [err, setErr] = useState<AppErr | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(null); setBusy(true);
    const fd = new FormData(e.currentTarget);
    const { error } = await supabase.from("contact_requests").insert({
      property_id: propertyId, name: String(fd.get("name")).trim(), phone: String(fd.get("phone")).trim(),
      message: String(fd.get("message")).trim(), callback: fd.get("callback") === "on",
    });
    setBusy(false);
    if (error) return setErr(frError(error));
    setDone(true);
  }
  if (done) return <div className="panel"><p>Message envoyé. L’annonceur vous répondra par téléphone ou WhatsApp.</p></div>;
  return (
    <form className="panel" onSubmit={submit}>
      <h2 style={{ marginTop: 0 }}>Écrire à l’annonceur</h2>
      <label>Votre nom<input name="name" required minLength={2} maxLength={80} /></label>
      <label>Votre téléphone<input name="phone" type="tel" required minLength={6} maxLength={20} placeholder="+243…" /></label>
      <label>Message<textarea name="message" required minLength={5} maxLength={1000} defaultValue="Bonjour, ce bien est-il toujours disponible ?" /></label>
      <label style={{ display: "flex", gap: 10, alignItems: "center" }}><input name="callback" type="checkbox" style={{ width: 22, minHeight: 22 }} />Je souhaite être rappelé(e)</label>
      <ErrorBox e={err} />
      <div className="actions"><button className="btn" disabled={busy}>{busy ? "Envoi…" : "Envoyer le message"}</button></div>
    </form>
  );
}
