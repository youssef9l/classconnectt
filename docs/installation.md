# Installation â€” ClassConnect

## PrÃ©requis

- **Node.js LTS >= 20** (inclut npm).
- Un compte **Supabase** (free tier suffit pour dÃ©marrer).
- (DÃ©ploiement) un compte **Vercel** ou hÃ©bergeur Node compatible.

> Sur la machine de prÃ©paration actuelle, Node.js/npm/git n'Ã©taient pas dÃ©tectÃ©s dans le PATH. Installer Node.js LTS depuis https://nodejs.org puis rouvrir le terminal.

## 1. Installer les dÃ©pendances

```powershell
cd "C:\Users\youssef\Documents\Projet par dÃ©faut"
npm install
```

## 2. CrÃ©er le projet Supabase

1. CrÃ©er un projet sur https://supabase.com (rÃ©gion la plus proche).
2. Dans **Project Settings > API**, rÃ©cupÃ©rer :
   - `Project URL` -> `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key -> `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key -> `SUPABASE_SERVICE_ROLE_KEY` (serveur uniquement).
3. Dans **Authentication > URL Configuration** :
   - Site URL : `http://localhost:3000` (dev) puis votre domaine prod.
   - Redirect URLs : `http://localhost:3000/auth/callback`, `https://VOTRE-DOMAINE/auth/callback`.

## 3. Appliquer les migrations SQL

Dans Supabase SQL Editor, exÃ©cuter **dans l'ordre** :

1. `supabase/migrations/0001_schema.sql`
2. `supabase/migrations/0002_functions.sql`
3. `supabase/migrations/0003_rls.sql`
4. `supabase/migrations/0004_storage.sql`

Alternative (CLI Supabase) :

```bash
supabase link --project-ref <ref>
supabase db push
```

## 4. CrÃ©er le premier administrateur plateforme

1. CrÃ©er un utilisateur via l'Ã©cran d'inscription Supabase Auth (ou l'app) avec votre email.
2. Dans SQL Editor, promouvoir ce compte (remplacer l'email) :

```sql
update public.profiles
set role = 'platform_admin', status = 'active', school_id = null
where id = (
  select id from auth.users where email = 'admin@exemple.com'
);
```

> Ce geste est manuel et exceptionnel : il sert uniquement Ã  amorcer la plateforme. Ensuite, les admins Ã©cole sont crÃ©Ã©s via invitations.

## 5. CrÃ©er l'Ã©tablissement Les Ã‰coles Lahlou

ConnectÃ© en `platform_admin` (ou via SQL initial) :

```sql
insert into public.schools (name, slug, city, country)
values ('Les Ã‰coles Lahlou', 'ecoles-lahlou', 'Casablanca', 'MA')
returning id;
```

Puis crÃ©er campus/annÃ©e/cycles/niveaux/filiÃ¨res/classes depuis l'interface admin (ou SQL pour l'amorÃ§age).

## 6. Variables d'environnement

```powershell
Copy-Item .env.example .env.local
```

Renseigner `.env.local` :

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 7. Lancer en dev

```powershell
npm run dev
```

Ouvrir http://localhost:3000.

## 8. VÃ©rifications minimales aprÃ¨s installation

```powershell
npm run typecheck
npm run lint
npm run build
```

## 9. DÃ©ploiement (Vercel)

1. Pousser le code sur GitHub.
2. Importer le repo dans Vercel.
3. Renseigner les variables d'environnement (mÃªmes clÃ©s, `NEXT_PUBLIC_APP_URL` = domaine prod).
4. Ajouter le domaine de callback dans Supabase Auth.
5. VÃ©rifier les politiques RLS en production avec des comptes de test par rÃ´le.

## 10. Sauvegardes

- Activer les sauvegardes Supabase (plan adaptÃ© Ã  la charge).
- Exporter rÃ©guliÃ¨rement le schÃ©ma + donnÃ©es critiques.
- Tester une restauration sur un projet de staging.

## 11. Notes importantes

- Ne jamais exposer `SUPABASE_SERVICE_ROLE_KEY` au client.
- Ne pas dÃ©sactiver RLS.
- Surveiller les quotas Supabase/Vercel (free tier) avant montÃ©e en charge.

## 10. Auto-inscription (sans code d'invitation)

Le flux /inscription permet maintenant à un élève/professeur de créer son compte en choisissant son rôle + vrai nom/prénom + date de naissance.
- Migration à appliquer : supabase/migrations/0005_self_signup_birthday.sql
- La fonction RPC public.self_register(...) crée/complète le profil et enregistre la date de naissance.
- Les notifications d'anniversaire sont générées via public.generate_birthday_notifications() (appelée automatiquement au chargement des tableaux de bord). Pour une exécution quotidienne automatique, planifier un cron Supabase/SQL (recommandé).
