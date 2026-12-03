export const SITE_NAME = "NdakoNaPete";
// Adresse publique du site (à renseigner dans .env.local et sur Vercel une fois le domaine choisi).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
// Coordonnées affichées sur la page Contact. Laissez vide ce qui n'existe pas encore.
export const CONTACT = { email: "", phone: "", whatsapp: "" };
// Tant que les textes légaux n'ont pas été relus par un juriste, un bandeau le signale. Passez à false après la relecture.
export const LEGAL_DRAFT = true;
export const LEGAL_UPDATED = "1er décembre 2026";
export const PAGES: [string, string][] = [["/a-propos", "À propos"], ["/comment-ca-marche", "Comment ça marche"], ["/conseils", "Conseils pour louer sans risque"], ["/faq", "Questions fréquentes"], ["/conditions", "Conditions d’utilisation"], ["/confidentialite", "Politique de confidentialité"], ["/contact", "Contact"]];
