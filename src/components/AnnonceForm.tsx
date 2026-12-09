"use client";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { AMENITIES, COMMUNES, TYPES } from "@/lib/constants";
import LocationPicker from "@/components/LocationPicker";
import { COMMUNE_CENTERS, KIN_CENTER } from "@/lib/map";
import { validateListing } from "@/lib/validate";
import { compressImage } from "@/lib/image";
import { frError, type AppErr } from "@/lib/errors";
import ErrorBox from "@/components/ErrorBox";
import type { Property } from "@/lib/types";
export default function AnnonceForm({ initial }: { initial?: Property }) {
  const v = initial;
  const router = useRouter();
  const [err, setErr] = useState<AppErr | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [type, setType] = useState(v?.type ?? TYPES[0]);
  const [tx, setTx] = useState<string>(v?.transaction ?? "location");
  const [kept, setKept] = useState<string[]>(v?.images ?? []);
  const [commune, setCommune] = useState<string>(v?.commune ?? COMMUNES[0]);
  const [pos, setPos] = useState<[number, number] | null>(v?.lat != null && v?.lng != null ? [v.lat, v.lng] : null);
  const [pf, setPf] = useState<{ phone: string | null; whatsapp: string | null } | null>(null);
  useEffect(() => { if (v) return; supabase.from("profiles").select("phone,whatsapp").maybeSingle().then(({ data }) => setPf(data)); }, [v]);
  const rooms = type !== "Parcelle" && type !== "Local commercial";
  const baths = type !== "Parcelle";
  const floor = ["Appartement", "Studio", "Local commercial"].includes(type);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(null);
    const fd = new FormData(e.currentTarget);
    const num = (k: string) => { const x = fd.get(k); return x !== null && x !== "" ? Number(x) : null; };
    const txt = (k: string) => String(fd.get(k) ?? "").trim() || null;
    const files = (fd.getAll("photos") as File[]).filter((f) => f.size > 0);
    const problems = validateListing({ title: txt("title") ?? "", transaction: tx, type, price: num("price"), phone: txt("phone"), whatsapp: txt("whatsapp"), guarantee: tx === "location" ? num("guarantee") : 0 }, kept.length + files.length);
    if (problems.length) return setErr({ fr: problems.join("\n"), tech: "validation du formulaire" });
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return router.push("/connexion");
    setBusy(true);
    const urls = [...kept];
    for (let i = 0; i < files.length; i++) {
      setStatus(`Préparation et envoi de la photo ${i + 1} sur ${files.length}…`);
      const f = await compressImage(files[i]);
      const path = `${session.user.id}/${crypto.randomUUID()}.${f.type === "image/jpeg" ? "jpg" : (f.name.split(".").pop() || "jpg").toLowerCase()}`;
      const up = await supabase.storage.from("property-images").upload(path, f, { contentType: f.type });
      if (up.error) { setBusy(false); setStatus(""); return setErr(frError(up.error)); }
      urls.push(supabase.storage.from("property-images").getPublicUrl(path).data.publicUrl);
    }
    setStatus("Enregistrement de l’annonce…");
    const furn = fd.get("furnished");
    const row = {
      title: txt("title"), description: txt("description"), transaction: tx, type, commune: txt("commune"), quartier: txt("quartier"), repere: txt("repere"),
      price_usd: num("price"), bedrooms: rooms ? num("bedrooms") : null, bathrooms: baths ? num("bathrooms") : null, area_m2: num("area"),
      floor: floor ? num("floor") : null, furnished: type === "Parcelle" ? null : furn === "oui" ? true : furn === "non" ? false : null,
      guarantee_months: tx === "location" ? num("guarantee") : null, charges: tx === "location" ? txt("charges") : null, min_lease_months: tx === "location" ? num("lease") : null,
      amenities: fd.getAll("amenities") as string[], phone: txt("phone"), whatsapp: txt("whatsapp"), images: urls, lat: pos ? pos[0] : null, lng: pos ? pos[1] : null,
    };
    const { error } = v ? await supabase.from("properties").update(row).eq("id", v.id) : await supabase.from("properties").insert(row);
    setBusy(false); setStatus("");
    if (error) return setErr(frError(error));
    router.push("/profil");
  }
  return (
    <form className="panel" onSubmit={submit} style={{ maxWidth: 680, margin: "24px auto" }}>
      <h1>{v ? "Modifier l’annonce" : "Publier une annonce"}</h1>
      <p className="mut">Votre annonce sera examinée avant d’apparaître sur le site.{v ? " Si vous changez le prix, le lieu ou les photos d’une annonce publiée, elle repasse en validation." : ""}</p>
      <label>Titre<input name="title" required minLength={5} maxLength={120} defaultValue={v?.title} placeholder="Ex. : Maison 4 chambres à Gombe" /></label>
      <div className="two">
        <label>Transaction<select value={tx} onChange={(e) => setTx(e.target.value)}><option value="location">Location</option><option value="vente">Vente</option></select></label>
        <label>Type de bien<select value={type} onChange={(e) => setType(e.target.value)}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label>Commune<select name="commune" value={commune} onChange={(e) => setCommune(e.target.value)}>{COMMUNES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Quartier<input name="quartier" defaultValue={v?.quartier ?? ""} /></label>
      </div>
      <label>Ruelle ou repère<input name="repere" defaultValue={v?.repere ?? ""} placeholder="Ex. : près de l’église, avenue…" /></label>
      <label>Position sur la carte (facultative)</label>
      <LocationPicker value={pos} center={COMMUNE_CENTERS[commune] ?? KIN_CENTER} onChange={setPos} />
      <div className="two">
        <label>Prix en USD{tx === "location" ? " par mois" : ""}<input name="price" type="number" min="1" required defaultValue={v?.price_usd} /></label>
        <label>Surface (m²)<input name="area" type="number" min="0" defaultValue={v?.area_m2 ?? ""} /></label>
        {rooms && <label>Chambres<input name="bedrooms" type="number" min="0" max="50" defaultValue={v?.bedrooms ?? ""} /></label>}
        {baths && <label>Salles de bain<input name="bathrooms" type="number" min="0" max="50" defaultValue={v?.bathrooms ?? ""} /></label>}
        {floor && <label>Étage<input name="floor" type="number" min="0" max="100" defaultValue={v?.floor ?? ""} /></label>}
        {type !== "Parcelle" && <label>Meublé<select name="furnished" defaultValue={v?.furnished === true ? "oui" : v?.furnished === false ? "non" : ""}><option value="">Non précisé</option><option value="oui">Oui</option><option value="non">Non</option></select></label>}
      </div>
      {tx === "location" && <div className="two">
        <label>Garantie locative (mois)<input name="guarantee" type="number" min="0" max="24" required defaultValue={v?.guarantee_months ?? ""} /></label>
        <label>Durée minimale du bail (mois)<input name="lease" type="number" min="0" max="60" defaultValue={v?.min_lease_months ?? ""} /></label>
        <label>Charges<input name="charges" defaultValue={v?.charges ?? ""} placeholder="Ex. : eau et électricité en plus" /></label>
      </div>}
      <label>Équipements</label>
      <div className="chips">{AMENITIES.map((a) => <label key={a} className="chip-check"><input type="checkbox" name="amenities" value={a} defaultChecked={v?.amenities?.includes(a)} />{a}</label>)}</div>
      <div className="two">
        <label>Téléphone<input key={"p" + (pf?.phone ?? "")} name="phone" type="tel" placeholder="+243…" defaultValue={v?.phone ?? pf?.phone ?? ""} /></label>
        <label>WhatsApp<input key={"w" + (pf?.whatsapp ?? "")} name="whatsapp" type="tel" placeholder="+243…" defaultValue={v?.whatsapp ?? pf?.whatsapp ?? ""} /></label>
      </div>
      <label>Description<textarea name="description" maxLength={2000} defaultValue={v?.description ?? ""} /></label>
      {kept.length > 0 && <div className="thumbs" style={{ marginTop: 14 }}>{kept.map((u) => (
        <div key={u} style={{ position: "relative", flex: "none" }}><img src={u} alt="" /><button type="button" className="fav" style={{ width: 32, height: 32, fontSize: 16 }} aria-label="Retirer cette photo" onClick={() => setKept(kept.filter((x) => x !== u))}>✕</button></div>
      ))}</div>}
      <label>{v ? "Photos à ajouter" : "Photos"} (3 à 10 au total, JPG, PNG ou WebP). Elles sont réduites automatiquement avant l’envoi.<input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple /></label>
      <ErrorBox e={err} />
      {status && <p className="mut">{status}</p>}
      <div className="actions"><button className="btn" disabled={busy}>{busy ? "Envoi en cours…" : v ? "Enregistrer les modifications" : "Publier l’annonce"}</button></div>
    </form>
  );
}
