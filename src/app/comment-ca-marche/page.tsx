import DocPage from "@/components/DocPage";
export const metadata = { title: "Comment ça marche", description: "Chercher un bien, contacter l’annonceur, publier et gérer une annonce sur NdakoNaPete." };
export default function Page() {
  return (
    <DocPage title="Comment ça marche">
      <h2>Pour chercher un bien</h2>
      <ol>
        <li>Sur l’accueil, choisissez location ou vente, la commune, le type de bien et votre prix maximum. Les filtres supplémentaires affinent par chambres, équipements ou prix minimum.</li>
        <li>Ouvrez une fiche pour voir les photos, le prix, la garantie locative, les charges et les équipements.</li>
        <li>Appelez, écrivez sur WhatsApp ou envoyez un message depuis la fiche. Le bouton cœur garde le bien dans vos favoris.</li>
        <li>Visitez avant de payer quoi que ce soit.</li>
      </ol>
      <h2>Pour publier une annonce</h2>
      <ol>
        <li>Créez un compte avec votre adresse e-mail.</li>
        <li>Cliquez sur « Publier une annonce » et remplissez le formulaire : prix, lieu, caractéristiques, au moins 3 photos et un numéro de contact.</li>
        <li>L’annonce est examinée avant d’apparaître sur le site. Elle reste « en attente » jusqu’à cette validation.</li>
        <li>Une annonce est valable 30 jours. Vous pouvez la renouveler, la modifier ou la marquer comme louée ou vendue depuis votre profil.</li>
      </ol>
      <p>Si vous changez le prix, le lieu ou les photos d’une annonce déjà publiée, elle repasse en validation.</p>
    </DocPage>
  );
}
