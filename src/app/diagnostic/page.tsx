"use client";
import { useEffect, useState } from "react";
import { supabase, envMissing } from "@/lib/supabase";
import { frError } from "@/lib/errors";
type Row = { label: string; ok: boolean; msg: string };
export default function Diagnostic() {
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => { (async () => {
    const out: Row[] = [{ label: "Fichier .env.local", ok: !envMissing, msg: envMissing ? "Variables absentes. Créez .env.local puis relancez npm run dev." : "Variables trouvées." }];
    if (!envMissing) {
      const t = async (label: string, fn: () => PromiseLike<{ error: unknown }>, okMsg: string) => {
        const { error } = await fn();
        const e = error ? frError(error) : null;
        out.push({ label, ok: !error, msg: e ? `${e.fr} [${e.tech}]` : okMsg });
      };
      await t("Connexion à Supabase et table properties", () => supabase.from("properties").select("id").limit(1), "OK");
      await t("Colonnes de la version 1.4 (script 0002)", () => supabase.from("properties").select("guarantee_months,amenities").limit(1), "OK");
      await t("Colonnes de la version 1.5 (script 0003)", () => supabase.from("properties").select("expires_at").limit(1), "OK");
      await t("Colonnes et rôle de modération de la version 1.7 (script 0004)", () => supabase.from("moderators").select("user_id").limit(1), "OK");
      await t("Colonne reject_reason (script 0004)", () => supabase.from("properties").select("reject_reason").limit(1), "OK");
      await t("Table contact_requests", () => supabase.from("contact_requests").select("id").limit(1), "OK");
      await t("Table reports", () => supabase.from("reports").select("id").limit(1), "OK");
      await t("Dossier de photos property-images", () => supabase.storage.from("property-images").list("", { limit: 1 }), "OK");
      const { data } = await supabase.auth.getSession();
      out.push({ label: "Session de connexion", ok: true, msg: data.session ? `Connecté : ${data.session.user.email}` : "Non connecté (normal si vous n’avez pas ouvert de session)." });
    }
    setRows(out);
  })(); }, []);
  return (
    <div className="wrap"><div className="panel"><h1>Diagnostic</h1>
      <p className="mut">Chaque ligne teste un élément nécessaire au site. Copiez les lignes en échec pour obtenir de l’aide.</p>
      {rows === null && <p>Vérification en cours…</p>}
      {rows?.map((r) => <p key={r.label}><b>{r.ok ? "✓" : "✗"} {r.label}</b><br /><span className={r.ok ? "mut" : "err"}>{r.msg}</span></p>)}
    </div></div>
  );
}
