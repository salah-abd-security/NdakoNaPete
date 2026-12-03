import { PRICE_RANGE } from "./constants";
export type ListingInput = { title: string; transaction: string; type: string; price: number | null; phone: string | null; whatsapp: string | null; guarantee: number | null };
const fmt = (n: number) => n.toLocaleString("fr-FR");
export function validateListing(v: ListingInput, nPhotos: number): string[] {
  const e: string[] = [];
  if (v.title.length < 5) e.push("Le titre doit avoir au moins 5 caractères.");
  const [min, max] = PRICE_RANGE[v.transaction] ?? [1, 1e7];
  if (v.price === null || v.price < min || v.price > max)
    e.push(`Prix irréaliste : ${v.transaction === "location" ? "un loyer" : "un prix de vente"} doit être entre ${fmt(min)} $ et ${fmt(max)} $${v.transaction === "location" ? " par mois" : ""}.`);
  if (v.transaction === "location" && v.guarantee === null) e.push("Indiquez la garantie locative en mois (0 s’il n’y en a pas).");
  if (!v.phone && !v.whatsapp) e.push("Indiquez au moins un téléphone ou un numéro WhatsApp.");
  if (nPhotos < 3 || nPhotos > 10) e.push(`Ajoutez de 3 à 10 photos (vous en avez choisi ${nPhotos}).`);
  return e;
}
