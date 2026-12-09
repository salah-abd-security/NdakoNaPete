"use client";
import { FormEvent, useState } from "react";
import { supabase } from "@/lib/supabase";
import { compressImage } from "@/lib/image";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "./ErrorBox";
export type Profile = { full_name: string | null; avatar_url: string | null; bio: string | null; phone: string | null; whatsapp: string | null; account_type: string; created_at: string; verified: boolean };
export default function ProfileForm({ profile, onSaved }: { profile: Profile | null; onSaved: () => void }) {
  const [err, setErr] = useState<AppErr | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(null); setSaved(false);
    const fd = new FormData(e.currentTarget);
    const txt = (k: string) => String(fd.get(k) ?? "").trim() || null;
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    setBusy(true);
    let avatar_url = profile?.avatar_url ?? null;
    const file = fd.get("avatar") as File | null;
    if (file && file.size > 0) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setBusy(false); return setErr({ fr: "Format de photo refusé. Utilisez JPG, PNG ou WebP.", tech: file.type }); }
      const f = await compressImage(file, 512, 0.85);
      const path = `${session.user.id}/avatar-${Date.now()}.${f.type === "image/jpeg" ? "jpg" : f.type === "image/webp" ? "webp" : "png"}`;
      const up = await supabase.storage.from("property-images").upload(path, f, { contentType: f.type });
      if (up.error) { setBusy(false); return setErr(frError(up.error)); }
      avatar_url = supabase.storage.from("property-images").getPublicUrl(path).data.publicUrl;
    }
    const { error } = await supabase.from("profiles").upsert({ user_id: session.user.id, full_name: txt("full_name"), bio: txt("bio"), phone: txt("phone"), whatsapp: txt("whatsapp"), account_type: txt("account_type") ?? "particulier", avatar_url, updated_at: new Date().toISOString() });
    setBusy(false);
    if (error) return setErr(frError(error));
    setSaved(true); onSaved(); window.dispatchEvent(new Event("profile-updated"));
  }
  return (
    <form className="panel" onSubmit={save}>
      <h2 style={{ marginTop: 0 }}>Modifier mon profil</h2>
      <p className="mut">Votre nom, votre photo et votre présentation s’affichent sur votre page d’annonceur. Votre téléphone et votre WhatsApp restent privés ; ils servent à préremplir vos annonces.</p>
      <label>Photo de profil<input name="avatar" type="file" accept="image/jpeg,image/png,image/webp" /></label>
      <label>Nom complet ou nom de l’agence<input name="full_name" maxLength={100} defaultValue={profile?.full_name ?? ""} /></label>
      <label>Présentation (300 caractères)<textarea name="bio" maxLength={300} defaultValue={profile?.bio ?? ""} placeholder="Ex. : Agent immobilier à Limete, locations et ventes de maisons." style={{ minHeight: 80 }} /></label>
      <div className="two">
        <label>Téléphone<input name="phone" type="tel" maxLength={20} placeholder="+243…" defaultValue={profile?.phone ?? ""} /></label>
        <label>WhatsApp<input name="whatsapp" type="tel" maxLength={20} placeholder="+243…" defaultValue={profile?.whatsapp ?? ""} /></label>
      </div>
      <label>Type de compte<select name="account_type" defaultValue={profile?.account_type ?? "particulier"}><option value="particulier">Particulier</option><option value="agence">Agent ou agence</option></select></label>
      <ErrorBox e={err} />
      {saved && <p className="ok-text">Profil enregistré.</p>}
      <div className="actions"><button className="btn" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer"}</button></div>
    </form>
  );
}
