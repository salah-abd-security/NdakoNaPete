import { LEGAL_DRAFT, LEGAL_UPDATED } from "@/lib/site";
export default function DocPage({ title, legal, children }: { title: string; legal?: boolean; children: React.ReactNode }) {
  return (
    <div className="wrap">
      <article className="panel doc" style={{ maxWidth: 760, margin: "24px auto" }}>
        <h1>{title}</h1>
        {legal && LEGAL_DRAFT && <p className="warn" style={{ margin: "0 0 12px" }}>Version provisoire, à faire relire par un juriste avant le lancement public.</p>}
        {legal && <p className="mut">Dernière mise à jour : {LEGAL_UPDATED}</p>}
        {children}
      </article>
    </div>
  );
}
