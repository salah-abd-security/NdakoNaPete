import DocPage from "@/components/DocPage";
import { CONTACT } from "@/lib/site";
export const metadata = { title: "Contact", description: "Contacter l’équipe NdakoNaPete." };
export default function Page() {
  const wa = CONTACT.whatsapp.replace(/\D/g, "");
  const any = CONTACT.email || CONTACT.phone || wa;
  return (
    <DocPage title="Contact">
      <p>Pour une question, un problème avec une annonce ou une demande concernant vos données, écrivez-nous.</p>
      {any ? (
        <ul>
          {CONTACT.email && <li>E-mail : <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>}
          {CONTACT.phone && <li>Téléphone : <a href={`tel:${CONTACT.phone}`}>{CONTACT.phone}</a></li>}
          {wa && <li>WhatsApp : <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">{CONTACT.whatsapp}</a></li>}
        </ul>
      ) : <p className="mut">Les coordonnées de contact seront publiées au lancement du site.</p>}
      <p>Pour signaler une annonce suspecte, le plus rapide reste le bouton « Signaler l’annonce » sur sa fiche.</p>
    </DocPage>
  );
}
