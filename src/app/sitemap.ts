import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";
import { PAGES, SITE_URL } from "@/lib/site";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixed: MetadataRoute.Sitemap = [{ url: SITE_URL, changeFrequency: "daily", priority: 1 }, ...PAGES.map(([href]) => ({ url: SITE_URL + href, changeFrequency: "monthly" as const, priority: 0.4 }))];
  try {
    const { data } = await supabase.from("properties").select("id,created_at").eq("status", "published").gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }).limit(5000);
    return [...fixed, ...(data ?? []).map((p) => ({ url: `${SITE_URL}/property/${p.id}`, lastModified: p.created_at, changeFrequency: "weekly" as const, priority: 0.7 }))];
  } catch { return fixed; }
}
