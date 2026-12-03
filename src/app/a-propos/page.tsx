import DocPage from "@/components/DocPage";
export const metadata = { title: "À propos", description: "NdakoNaPete réunit des annonces de maisons, appartements, parcelles et locaux à Kinshasa." };
export default function Page() {
  return (
    <DocPage title="À propos de NdakoNaPete">
      <p>NdakoNaPete est un site d’annonces immobilières pour Kinshasa. On y trouve des maisons, des appartements, des studios, des parcelles et des locaux à louer ou à acheter, classés par commune et par quartier.</p>
      <p>Chercher un logement à Kinshasa demande souvent de multiplier les appels et les déplacements, avec peu d’informations fiables au départ. Chaque annonce indique donc le prix en dollars, la commune, le quartier, un repère, la garantie locative demandée, les équipements et des photos.</p>
      <p>Chaque annonce est examinée avant d’être publiée, et chacun peut signaler une annonce qui lui paraît fausse. Le site met en relation les personnes qui cherchent et celles qui proposent un bien. Il ne participe pas aux paiements entre elles.</p>
      <p>NdakoNaPete vise d’abord Kinshasa, puis d’autres villes de la RDC.</p>
    </DocPage>
  );
}
