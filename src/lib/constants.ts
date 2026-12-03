import type { Property } from "./types";
export const COMMUNES = ["Bandalungwa","Barumbu","Bumbu","Gombe","Kalamu","Kasa-Vubu","Kimbanseke","Kinshasa","Kintambo","Kisenso","Lemba","Limete","Lingwala","Makala","Maluku","Masina","Matete","Mont-Ngafula","Ndjili","Ngaba","Ngaliema","Ngiri-Ngiri","Nsele","Selembao"];
export const TYPES = ["Maison","Appartement","Studio","Parcelle","Local commercial"];
export const price = (p: Property) => `${Number(p.price_usd).toLocaleString("fr-FR")} $` + (p.transaction === "location" ? "/mois" : "");
export const STATUS: Record<string, [string, string]> = { pending: ["En attente de validation", "wait"], published: ["Publiée", "ok"], closed: ["Louée ou vendue", ""], rejected: ["Refusée", "bad"] };

export const AMENITIES = ["Eau courante","Forage","Électricité","Groupe électrogène","Panneaux solaires","Parking","Clôture","Gardien","Route goudronnée"];
// Fourchettes de prix plausibles en USD (à ajuster selon le marché) : [minimum, maximum]
export const PRICE_RANGE: Record<string, [number, number]> = { location: [20, 20000], vente: [500, 5000000] };
export const REPORT_REASONS: Record<string, string> = { deja_louee: "Déjà louée ou vendue", faux_prix: "Faux prix", fausses_photos: "Fausses photos", arnaque: "Arnaque", autre: "Autre" };
