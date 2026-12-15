# ClassConnect

Plateforme scolaire multi-Ã©tablissements pour les **Ã‰coles Lahlou** (Sidi Bernoussi, Casablanca, Maroc).

ClassConnect centralise classes, matiÃ¨res, devoirs, travaux par photo, corrections, notes, annonces et discussions dans une application web installable (PWA), avec contrÃ´le d'accÃ¨s strict cÃ´tÃ© base de donnÃ©es.

## Ã‰tat du dÃ©pÃ´t (point de reprise)

Ce dÃ©pÃ´t contient la **fondation technique** du projet :

- `docs/` : architecture, permissions, plan d'exÃ©cution, guide d'installation.
- `supabase/migrations/` : schÃ©ma PostgreSQL complet, fonctions de sÃ©curitÃ©, RLS, buckets Storage.
- `src/` : squelette Next.js (App Router, TypeScript, Tailwind) avec les routes, layouts par rÃ´le, clients Supabase et premiers Ã©crans fonctionnels (connexion, invitation, garde de rÃ´le).

**Ce qui n'est pas encore cÃ¢blÃ©** : l'exÃ©cution rÃ©elle nÃ©cessite Node.js + un projet Supabase configurÃ©. Les modules mÃ©tier (CRUD admin complet, upload photo, messagerie temps rÃ©el, notes) sont structurÃ©s mais doivent Ãªtre complÃ©tÃ©s phase par phase (voir `docs/plan-execution.md`).

## Principes non nÃ©gociables

- **Dynamique** : aucune classe/filiÃ¨re/niveau codÃ© en dur. Tout est administrable.
- **SÃ©curitÃ© en base** : RLS PostgreSQL + politiques Storage. Le frontend ne fait pas foi.
- **Isolation** : un professeur ne voit que ses classes affectÃ©es ; un Ã©lÃ¨ve ne voit que ses propres notes/travaux.
- **RÃ´les sÃ©parÃ©s** : `student`, `teacher`, `school_admin`, `platform_admin`. Un Ã©lÃ¨ve ne peut pas s'auto-promouvoir (rÃ´le attribuÃ© par invitation/RPC serveur).
- **DonnÃ©es rÃ©elles uniquement** : pas de fausses donnÃ©es prÃ©sentÃ©es comme rÃ©elles.
- **Budget 0 DH au dÃ©marrage** : Supabase (free tier) + Vercel (free tier) + PWA. Aucune dÃ©pendance payante obligatoire.

## Pile

| Couche | Choix | Raison |
|---|---|---|
| Frontend | Next.js (App Router) + TypeScript + Tailwind | SSR/route groups, typage, rapide |
| UI | Composants maison style shadcn/ui (Radix-ready) | LÃ©ger, maÃ®trisÃ©, sans lock-in |
| Backend/BaaS | Supabase (Postgres, Auth, Storage, Realtime) | Gratuit au dÃ©part, RLS natif |
| Auth | Supabase Auth (email+mot de passe, Google OAuth) | Sessions sÃ©curisÃ©es |
| Stockage | Supabase Storage (buckets privÃ©s) | URLs signÃ©es, pas de fichiers publics |
| PWA | manifest + service worker | Installable sans store |
| DÃ©ploiement | Vercel (ou Ã©quivalent) | Free tier, compatible Next.js |

## DÃ©marrage rapide

Voir **[docs/installation.md](docs/installation.md)**.

RÃ©sumÃ© :

```bash
# 1. Installer Node.js LTS (>= 20) puis :
npm install
cp .env.example .env.local   # renseigner les clÃ©s Supabase
# 2. Appliquer les migrations dans Supabase (SQL Editor ou supabase db push)
# 3. Lancer
npm run dev
```

## Structure

```
.
â”œâ”€â”€ docs/                       # Architecture, permissions, installation, plan
â”œâ”€â”€ supabase/
â”‚   â””â”€â”€ migrations/             # 0001_schema, 0002_functions, 0003_rls, 0004_storage
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ app/                    # Routes Next.js (App Router)
â”‚   â”‚   â”œâ”€â”€ (public)/           # login, inscription, reset, legal
â”‚   â”‚   â”œâ”€â”€ (student)/          # espace Ã©lÃ¨ve
â”‚   â”‚   â”œâ”€â”€ (teacher)/          # espace professeur
â”‚   â”‚   â”œâ”€â”€ (admin)/            # espace admin scolaire
â”‚   â”‚   â””â”€â”€ (platform)/         # espace admin plateforme
â”‚   â”œâ”€â”€ components/             # UI rÃ©utilisable
â”‚   â”œâ”€â”€ lib/                    # supabase clients, auth, utils, types
â”‚   â””â”€â”€ middleware.ts           # garde de session / redirections par rÃ´le
â”œâ”€â”€ public/                     # manifest, icÃ´nes PWA
â””â”€â”€ .env.example
```

## Documentation

- [Architecture](docs/architecture.md)
- [SchÃ©ma & permissions](docs/permissions.md)
- [Installation & dÃ©ploiement](docs/installation.md)
- [Plan d'exÃ©cution](docs/plan-execution.md)
- [ConfidentialitÃ© (brouillon)](docs/confidentialite.md)

## Licence

Ã€ dÃ©finir par l'Ã©tablissement. Le code est prÃ©vu pour Ãªtre maintenu en interne.

