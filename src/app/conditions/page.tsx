import DocPage from "@/components/DocPage";
export const metadata = { title: "Conditions d’utilisation", description: "Règles d’utilisation du site NdakoNaPete pour les visiteurs et les annonceurs." };
export default function Page() {
  return (
    <DocPage title="Conditions d’utilisation" legal>
      <h2>1. Objet</h2>
      <p>NdakoNaPete publie des annonces immobilières et met en relation les personnes qui cherchent un bien avec celles qui le proposent. Utiliser le site vaut acceptation de ces conditions.</p>
      <h2>2. Rôle du site</h2>
      <p>NdakoNaPete n’est ni agence immobilière, ni mandataire, ni partie aux contrats conclus entre visiteurs et annonceurs. Le site ne reçoit aucun paiement de loyer, de garantie ou de prix de vente. Chacun reste responsable de vérifier le bien, le propriétaire et les documents avant de s’engager.</p>
      <h2>3. Compte</h2>
      <p>Publier une annonce et enregistrer des favoris demandent un compte. Vous fournissez une adresse e-mail valide, vous gardez votre mot de passe confidentiel, et vous répondez de l’activité faite avec votre compte.</p>
      <h2>4. Règles pour les annonces</h2>
      <ul>
        <li>L’annonce décrit un bien réel que vous avez le droit de louer ou de vendre, ou pour lequel vous avez un mandat.</li>
        <li>Le prix, le lieu, les caractéristiques et les photos sont exacts et à jour. Les photos sont celles du bien, ou vous avez le droit de les utiliser.</li>
        <li>Une annonce par bien. Les doublons, les annonces trompeuses et les contenus illégaux, injurieux ou sans rapport avec l’immobilier sont interdits.</li>
        <li>Vous marquez le bien comme loué ou vendu dès qu’il n’est plus disponible.</li>
      </ul>
      <h2>5. Modération</h2>
      <p>Chaque annonce est examinée avant publication. NdakoNaPete peut refuser, masquer ou supprimer une annonce, et suspendre un compte, notamment après un signalement fondé ou en cas de non-respect de ces règles. Une annonce expire après 30 jours sauf renouvellement.</p>
      <h2>6. Contenu publié</h2>
      <p>Vous gardez vos droits sur vos textes et vos photos. Vous autorisez NdakoNaPete à les afficher sur le site et dans les aperçus de partage, pendant la durée de l’annonce.</p>
      <h2>7. Responsabilité</h2>
      <p>NdakoNaPete s’efforce de limiter les fausses annonces, sans pouvoir vérifier chaque information. Le site n’est pas responsable des pertes liées à une transaction conclue entre utilisateurs. Il peut aussi être interrompu pour maintenance ou en cas de panne d’un service tiers.</p>
      <h2>8. Modification des conditions</h2>
      <p>Ces conditions peuvent évoluer. La date de dernière mise à jour figure en haut de cette page.</p>
      <h2>9. Contact</h2>
      <p>Pour toute question, utilisez la page Contact.</p>
    </DocPage>
  );
}
