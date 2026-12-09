export type Property = {
  id: string; owner_id: string; title: string; description: string | null;
  transaction: "location" | "vente"; type: string; commune: string;
  quartier: string | null; repere: string | null; price_usd: number;
  bedrooms: number | null; bathrooms: number | null; area_m2: number | null;
  phone: string | null; whatsapp: string | null; images: string[]; lat: number | null; lng: number | null; guarantee_months: number | null; charges: string | null; min_lease_months: number | null; floor: number | null; furnished: boolean | null; amenities: string[];
  status: "pending" | "published" | "closed" | "rejected"; reject_reason: string | null; created_at: string; expires_at: string;
};
