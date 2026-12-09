import DocPage from "@/components/DocPage";
export const metadata = { title: "Politique de confidentialité", description: "Quelles données NdakoNaPete collecte, pourquoi et comment les protéger ou les supprimer." };
export default function Page() {
  return (
    <DocPage title="Politique de confidentialité" legal>
      <h2>Données collectées</h2>
      <ul>
        <li>À l’inscription : votre adresse e-mail et votre mot de passe. Le mot de passe est géré par le service d’authentification et n’est pas lisible par le site.</li>
        <li>Quand vous publiez : le contenu de l’annonce, vos photos et les numéros de téléphone ou de WhatsApp que vous choisissez d’afficher.</li>
        <li>Quand vous écrivez à un annonceur : votre nom, votre téléphone et votre message, que l’annonceur concerné peut lire.</li>
        <li>Quand vous signalez une annonce : le motif et le détail que vous saisissez.</li>
        <li>Si vous les renseignez dans votre profil : votre nom, votre photo, votre présentation, votre téléphone, votre WhatsApp et votre type de compte (particulier ou agence). Le nom, la photo, la présentation et le type de compte s’affichent sur votre page d’annonceur tant que vous avez une annonce publiée. Le téléphone et le WhatsApp du profil restent privés ; ceux que vous mettez dans une annonce sont visibles avec elle.</li>
        <li>Si vous laissez un avis sur un annonceur : votre note, votre commentaire et le nom de votre profil, visibles de tous sur la page de l’annonceur.</li>
        <li>Si vous demandez le badge « annonceur vérifié » : le texte de présentation que vous écrivez, lu par la modération. Aucun document n’est demandé pour le moment.</li>
        <li>Les vues de vos annonces, comptées par annonce et par jour, sans enregistrer qui les consulte.</li>
        <li>Si vous placez votre bien sur la carte : une position approximative, arrondie par le site à une zone d’environ 200 mètres. Le point exact n’est jamais enregistré ni affiché.</li>
        <li>Vos favoris, liés à votre compte.</li>
      </ul>
      <h2>Pourquoi ces données</h2>
      <p>Elles servent à faire fonctionner le site : créer votre compte, afficher les annonces, transmettre les messages, examiner les annonces et traiter les signalements. Elles ne sont pas vendues.</p>
      <h2>Qui les voit</h2>
      <p>Le contenu d’une annonce publiée, y compris les numéros affichés, est visible de tous les visiteurs. Les messages ne sont visibles que de l’annonceur concerné. L’équipe de modération peut consulter les annonces et les signalements.</p>
      <h2>Où elles sont stockées</h2>
      <p>Les données sont stockées chez des prestataires techniques : Supabase pour la base de données, l’authentification et les photos, et Vercel pour l’hébergement du site. Ces prestataires peuvent se trouver hors de la RDC.</p>
      <h2>Cookies et stockage local</h2>
      <p>Le site utilise le stockage du navigateur pour garder votre connexion ouverte. Il n’utilise pas de cookies publicitaires.</p>
      <h2>Durée de conservation</h2>
      <p>Vos données sont conservées tant que votre compte existe et tant que leur conservation sert à la modération. La durée exacte sera précisée avant le lancement public.</p>
      <h2>Vos droits</h2>
      <p>Vous pouvez supprimer votre compte vous-même depuis votre profil : vos annonces, vos photos, vos favoris et les messages que vous avez envoyés sont alors effacés. Les signalements que vous avez faits sont gardés pour la modération, sans lien avec votre compte. Pour demander l’accès à vos données ou leur correction, écrivez depuis la page Contact.</p>
    </DocPage>
  );
}
