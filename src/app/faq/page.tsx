import DocPage from "@/components/DocPage";
export const metadata = { title: "Questions fréquentes", description: "Réponses aux questions les plus posées sur NdakoNaPete." };
const QA: [string, string][] = [
  ["Publier une annonce est-il payant ?", "Non, pour le moment la publication est gratuite."],
  ["Pourquoi mon annonce est-elle « en attente » ?", "Chaque annonce est examinée avant d’être publiée. Elle apparaît sur le site dès qu’elle est validée."],
  ["Combien de temps une annonce reste-t-elle en ligne ?", "30 jours. Vous pouvez la renouveler depuis votre profil, avant ou après son expiration."],
  ["Que se passe-t-il si je modifie mon annonce ?", "Les changements de texte ou de détails sont pris en compte tout de suite. Si vous changez le prix, le lieu ou les photos d’une annonce publiée, elle repasse en validation."],
  ["Le bien est loué ou vendu, que faire ?", "Dans votre profil, utilisez « Marquer comme louée ou vendue ». L’annonce disparaît des recherches."],
  ["Comment signaler une fausse annonce ?", "Ouvrez la fiche, cliquez sur « Signaler l’annonce » et choisissez un motif."],
  ["Faut-il un compte pour contacter un annonceur ?", "Non. Vous pouvez appeler, écrire sur WhatsApp ou envoyer un message sans compte. Le compte sert à publier et à garder des favoris."],
  ["Comment laisser un avis sur un annonceur ?", "Connectez-vous, puis écrivez à l’annonceur avec le formulaire « Écrire » d’une de ses annonces. Une fois le message envoyé, vous pouvez le noter de 1 à 5 étoiles sur sa page et laisser un commentaire. Un appel ou un message WhatsApp fait en dehors du site ne permet pas encore de donner un avis."],
  ["Comment obtenir le badge « annonceur vérifié » ?", "Dans votre profil, onglet « Mon profil », remplissez la demande de badge en vous présentant : propriétaire, agent ou agence, adresse du bureau. La modération examine la demande et peut vous contacter. Le badge s’affiche ensuite sur votre page et sur vos fiches."],
  ["Où voir les vues de mes annonces ?", "Dans votre profil, bouton « Tableau de bord » : vues par jour, messages reçus et favoris pour chaque annonce."],
  ["L’adresse exacte de mon bien est-elle visible sur la carte ?", "Non. Vous placez le bien sur la carte, mais le site arrondit la position et n’affiche qu’une zone d’environ 200 mètres. Le quartier et le repère que vous écrivez restent visibles."],
  ["Le bouton « Près de moi » partage-t-il ma position ?", "Votre position sert seulement à centrer la carte dans votre navigateur. Elle n’est pas envoyée à nos serveurs."],
  ["J’ai oublié mon mot de passe, que faire ?", "Sur la page de connexion, cliquez sur « Mot de passe oublié ? », saisissez l’adresse e-mail de votre compte et ouvrez le lien reçu pour choisir un nouveau mot de passe."],
  ["Comment supprimer mon compte ou mes données ?", "Dans votre profil, tout en bas, utilisez « Supprimer mon compte ». Vos annonces, vos photos, vos favoris et les messages que vous avez envoyés sont effacés. La suppression est définitive."],
];
export default function Page() {
  return (
    <DocPage title="Questions fréquentes">
      {QA.map(([q, a]) => <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
    </DocPage>
  );
}
