"use client";
import { useCallback, useEffect, useState } from "react";
import { supabase, envMissing } from "@/lib/supabase";
import { frError } from "@/lib/errors";
type Row = { label: string; ok: boolean; msg: string };
export default function Diagnostic() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [copied, setCopied] = useState(false);
  const run = useCallback(async () => {
    setRows(null); setCopied(false);
    const out: Row[] = [{ label: "Fichier .env.local", ok: !envMissing, msg: envMissing ? "Variables absentes. Créez .env.local puis relancez npm run dev." : "Variables trouvées." }];
    if (!envMissing) {
      const t = async (label: string, fn: () => PromiseLike<{ error: unknown }>) => {
        try {
          const { error } = await fn();
          const e = error ? frError(error) : null;
          out.push({ label, ok: !error, msg: e ? `${e.fr} [${e.tech}]` : "OK" });
        } catch (x) {
          const e = frError(x);
          out.push({ label, ok: false, msg: `${e.fr} [${e.tech}]` });
        }
      };
      await t("Connexion à Supabase et table properties", () => supabase.from("properties").select("id").limit(1));
      await t("Colonnes de la version 1.4 (script 0002)", () => supabase.from("properties").select("guarantee_months,amenities").limit(1));
      await t("Colonnes de la version 1.5 (script 0003)", () => supabase.from("properties").select("expires_at").limit(1));
      await t("Colonnes et rôle de modération de la version 1.7 (script 0004)", () => supabase.from("moderators").select("user_id").limit(1));
      await t("Colonne reject_reason (script 0004)", () => supabase.from("properties").select("reject_reason").limit(1));
      await t("Table contact_requests", () => supabase.from("contact_requests").select("id").limit(1));
      await t("Table des profils (script 0005)", () => supabase.from("profiles").select("user_id").limit(1));
      await t("Colonnes du profil (script 0006)", () => supabase.from("profiles").select("avatar_url,bio,created_at").limit(1));
      await t("Page publique d’annonceur (script 0006)", () => supabase.rpc("get_annonceur", { uid: "00000000-0000-0000-0000-000000000000" }));
      await t("Table des avis (script 0007)", () => supabase.from("reviews").select("id").limit(1));
      await t("Fonctions des avis (script 0007)", () => supabase.rpc("advertiser_rating", { uid: "00000000-0000-0000-0000-000000000000" }));
      await t("Compteur de vues (script 0008)", () => supabase.from("property_views").select("property_id").limit(1));
      await t("Demandes de badge (script 0008)", () => supabase.from("verification_requests").select("id").limit(1));
      await t("Colonne verified du profil (script 0008)", () => supabase.from("profiles").select("verified").limit(1));
      await t("Fonction de comptage des vues (script 0008)", () => supabase.rpc("track_view", { pid: "00000000-0000-0000-0000-000000000000" }));
      await t("Position des biens pour la carte (script 0009)", () => supabase.from("properties").select("lat,lng").limit(1));
      await t("Table reports", () => supabase.from("reports").select("id").limit(1));
      await t("Dossier de photos property-images", () => supabase.storage.from("property-images").list("", { limit: 1 }));
      const { data } = await supabase.auth.getSession();
      out.push({ label: "Session de connexion", ok: true, msg: data.session ? `Connecté : ${data.session.user.email}` : "Non connecté (normal si vous n’avez pas ouvert de session)." });
      if (data.session) {
        const m = await supabase.rpc("is_moderator");
        out.push({ label: "Rôle de modérateur", ok: !m.error, msg: m.error ? `${frError(m.error).fr} [${frError(m.error).tech}]` : m.data === true ? "Ce compte est modérateur." : "Ce compte n’est pas modérateur (normal tant que vous ne vous êtes pas ajouté)." });
      }
    }
    setRows(out);
  }, []);
  useEffect(() => { run(); }, [run]);
  const bad = rows?.filter((r) => !r.ok) ?? [];
  async function copy() {
    await navigator.clipboard.writeText(bad.map((r) => `${r.label} : ${r.msg}`).join("\n"));
    setCopied(true);
  }
  return (
    <div className="wrap"><div className="panel" style={{ maxWidth: 760, margin: "24px auto" }}>
      <h1>Diagnostic</h1>
      <p className="mut">Chaque ligne teste un élément nécessaire au site. Copiez les lignes en échec pour obtenir de l’aide.</p>
      {rows === null && <p className="mut">Vérification en cours…</p>}
      {rows && <p style={{ fontWeight: 800, fontSize: 18, margin: "12px 0", color: bad.length ? "#B3261E" : "#0B5D3B" }}>{bad.length ? `✗ ${bad.length} élément${bad.length > 1 ? "s" : ""} à corriger` : "✓ Tout est en ordre"}</p>}
      {rows?.map((r) => (
        <div key={r.label} style={{ background: r.ok ? "#EAF7F0" : "#FBE4E2", borderLeft: `5px solid ${r.ok ? "#1F9D63" : "#B3261E"}`, borderRadius: 10, padding: "10px 14px", margin: "8px 0" }}>
          <b style={{ color: r.ok ? "#0B5D3B" : "#B3261E" }}>{r.ok ? "✓" : "✗"} {r.label}</b>
          <div style={{ fontSize: 14, color: r.ok ? "#3F6B58" : "#7A1F18", marginTop: 2, wordBreak: "break-word" }}>{r.msg}</div>
        </div>
      ))}
      <div className="actions">
        <button className="btn" onClick={run} disabled={rows === null}>Relancer le diagnostic</button>
        {bad.length > 0 && <button className="btn o" onClick={copy}>{copied ? "Copié" : "Copier les lignes en échec"}</button>}
      </div>
    </div></div>
  );
}
