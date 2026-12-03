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
