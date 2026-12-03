"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "./ErrorBox";
export default function DeleteAccount() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<AppErr | null>(null);
  async function del() {
    setBusy(true); setErr(null);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { router.push("/connexion"); return; }
    const uid = session.user.id;
    const bucket = supabase.storage.from("property-images");
    const ls = await bucket.list(uid, { limit: 1000 });
    if (ls.error) { setBusy(false); return setErr(frError(ls.error)); }
    if (ls.data.length) {
      const rm = await bucket.remove(ls.data.map((f) => `${uid}/${f.name}`));
      if (rm.error) { setBusy(false); return setErr(frError(rm.error)); }
    }
    const r = await supabase.rpc("delete_my_account");
    if (r.error) { setBusy(false); return setErr(frError(r.error)); }
    await supabase.auth.signOut();
    router.push("/");
  }
  return (
    <div className="panel">
      <h2 style={{ marginTop: 0 }}>Supprimer mon compte</h2>
      <p className="mut">Cette action est définitive. Vos annonces, vos photos, vos favoris et les messages que vous avez envoyés sont effacés.</p>
      {!open ? <button className="btn danger" onClick={() => setOpen(true)}>Supprimer mon compte</button> : (
        <>
          <label>Tapez SUPPRIMER pour confirmer<input value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" /></label>
          <ErrorBox e={err} />
          <div className="actions">
            <button className="btn danger" disabled={busy || word !== "SUPPRIMER"} onClick={del}>{busy ? "Suppression…" : "Supprimer définitivement"}</button>
            <button className="btn o" disabled={busy} onClick={() => { setOpen(false); setWord(""); }}>Annuler</button>
          </div>
        </>
      )}
    </div>
  );
}
