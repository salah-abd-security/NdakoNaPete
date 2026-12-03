import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { envMissing } from "@/lib/supabase";
import { SITE_URL } from "@/lib/site";
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "NdakoNaPete, annonces immobilières à Kinshasa", template: "%s · NdakoNaPete" },
  description: "Louez ou achetez maisons, appartements, parcelles et locaux à Kinshasa. Prix en dollars, garantie locative et équipements indiqués.",
  openGraph: { siteName: "NdakoNaPete", locale: "fr_CD", type: "website" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr"><body><Nav /><main>{envMissing && <div className="warn">Configuration manquante : créez le fichier .env.local avec NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY, puis relancez npm run dev. Page de contrôle : /diagnostic</div>}{children}</main><Footer /></body></html>;
}
