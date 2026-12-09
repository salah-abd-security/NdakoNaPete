"use client";
import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
// Compte une vue par session de navigation, sans compter le propriétaire de l'annonce.
export default function ViewTracker({ id, ownerId }: { id: string; ownerId: string }) {
  useEffect(() => { (async () => {
    try {
      const key = `ndp-view-${id}`;
      if (sessionStorage.getItem(key)) return;
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user.id === ownerId) return;
      sessionStorage.setItem(key, "1");
      await supabase.rpc("track_view", { pid: id });
    } catch { /* le comptage ne doit jamais gêner la page */ }
  })(); }, [id, ownerId]);
  return null;
}
