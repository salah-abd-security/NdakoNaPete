export type AppErr = { fr: string; tech: string };
const RULES: [RegExp, string][] = [
  [/invalid login credentials/i, "E-mail ou mot de passe incorrect."],
  [/email not confirmed/i, "Adresse e-mail non confirmée. Ouvrez le lien reçu par e-mail, puis reconnectez-vous."],
  [/already registered|already been registered/i, "Un compte existe déjà avec cette adresse. Connectez-vous."],
  [/password should be at least|weak password/i, "Mot de passe trop court ou trop faible (8 caractères au moins)."],
  [/rate limit|too many requests/i, "Trop de tentatives ou d’e-mails envoyés pour l’instant. Patientez un moment, ou désactivez la confirmation par e-mail dans Supabase pour les tests."],
  [/failed to fetch|networkerror|load failed/i, "Impossible de joindre Supabase. Vérifiez la connexion Internet et l’adresse du projet dans .env.local, puis relancez npm run dev."],
  [/invalid api key|no api key|apikey/i, "Clé Supabase incorrecte. Vérifiez NEXT_PUBLIC_SUPABASE_ANON_KEY dans .env.local, puis relancez npm run dev."],
  [/bucket not found/i, "Le dossier de photos « property-images » n’existe pas dans Supabase Storage. Exécutez le script SQL 0001_init.sql."],
  [/maximum allowed size|payload too large/i, "Une photo est trop lourde (5 Mo au maximum)."],
  [/mime type/i, "Format de photo refusé. Utilisez JPG, PNG ou WebP."],
  [/column .* does not exist|PGRST204/i, "Une colonne manque dans Supabase. Exécutez les scripts SQL 0002, 0003 et 0004 du dossier supabase/migrations."],
  [/could not find the table|does not exist|PGRST205|42P01/i, "Une table manque dans Supabase. Exécutez les scripts SQL du dossier supabase/migrations (0001 puis 0002)."],
  [/row-level security|42501/i, "Action refusée par les règles de sécurité. Vérifiez que vous êtes connecté et que les scripts SQL ont été exécutés en entier."],
  [/trop de messages/i, "Trop de messages envoyés avec ce numéro. Réessayez dans une heure."],
  [/violates check constraint|23514/i, "Une valeur du formulaire est refusée par la base (prix, nombre de photos ou champs du type de bien)."],
];
export function frError(e: unknown): AppErr {
  const o = (e ?? {}) as { message?: string; code?: string };
  const tech = [o.code, o.message].filter(Boolean).join(" ") || (typeof e === "string" ? e : JSON.stringify(e));
  const hit = RULES.find(([re]) => re.test(tech));
  return { fr: hit ? hit[1] : "Une erreur est survenue.", tech };
}
