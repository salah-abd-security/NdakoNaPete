import { supabase } from "./supabase";
let cache: Promise<Set<string>> | null = null;
export const loadFavs = () => (cache ??= Promise.resolve(supabase.from("favorites").select("property_id")).then(({ data }) => new Set<string>((data ?? []).map((r) => r.property_id))));
export const resetFavs = () => { cache = null; };
