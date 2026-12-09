import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/profil", "/publier", "/modifier", "/connexion", "/favoris", "/diagnostic", "/tableau-de-bord", "/moderation", "/mot-de-passe-oublie", "/nouveau-mot-de-passe"] }], sitemap: `${SITE_URL}/sitemap.xml` };
}
