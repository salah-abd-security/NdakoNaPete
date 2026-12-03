# NdakoNaPete — v1
Next.js (TypeScript) + Supabase (Postgres, Auth, Storage).

## Démarrage
1. Créez un projet sur supabase.com. Dans *SQL Editor*, collez et exécutez `supabase/migrations/0001_init.sql`.
2. Copiez `.env.example` en `.env.local` et renseignez l’URL et la clé « anon » (Project Settings > API).
3. `npm install` puis `npm run dev` → http://localhost:3000
4. Créez un compte, publiez une annonce : elle est « en attente ». Pour la publier, ouvrez *Table Editor > properties* dans Supabase et passez `status` à `published`.

## Mise en ligne
GitHub : `git init`, `git add .`, `git commit`, puis poussez vers votre dépôt. Hébergement : importez le dépôt dans Vercel et ajoutez les deux variables d’environnement.
