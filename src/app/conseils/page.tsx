import DocPage from "@/components/DocPage";
export const metadata = { title: "Conseils pour louer sans risque", description: "Les précautions à prendre avant de payer une garantie ou un loyer." };
export default function Page() {
  return (
    <DocPage title="Conseils pour louer sans risque">
      <p>Ces conseils valent pour toute annonce, sur NdakoNaPete comme ailleurs.</p>
      <h2>Avant de payer</h2>
      <ul>
        <li>Ne versez ni garantie, ni loyer, ni « frais de réservation » avant d’avoir visité le bien et vu qui en est le propriétaire ou le mandataire.</li>
        <li>Visitez en journée, si possible accompagné, et vérifiez l’eau, l’électricité, la toiture, les portes et la clôture.</li>
        <li>Demandez à la personne de prouver qu’elle a le droit de louer ou de vendre : titre de propriété, mandat écrit ou pièce d’identité qui correspond.</li>
      </ul>
      <h2>Au moment de s’engager</h2>
      <ul>
        <li>Faites écrire le montant du loyer, le nombre de mois de garantie, la durée du bail et les charges. Gardez un exemplaire signé.</li>
        <li>Exigez un reçu pour chaque somme versée, avec la date, le montant et le nom de la personne qui l’a reçue.</li>
        <li>Pour un achat, faites vérifier les documents de la parcelle ou de la maison avant tout versement.</li>
      </ul>
      <h2>Signes qui doivent alerter</h2>
      <ul>
        <li>Un prix très inférieur à celui des biens comparables du même quartier.</li>
        <li>Un annonceur qui refuse la visite, ou qui demande de l’argent par transfert avant de vous rencontrer.</li>
        <li>Des photos qui ne correspondent pas à ce que vous voyez sur place.</li>
      </ul>
      <p>Si une annonce vous paraît suspecte, utilisez le bouton « Signaler l’annonce » sur sa fiche.</p>
    </DocPage>
  );
}
