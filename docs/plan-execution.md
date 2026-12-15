# Plan d'exÃ©cution â€” ClassConnect

## Phase 1 â€” Fondation (faite dans ce dÃ©pÃ´t)
- [x] Architecture, schÃ©ma, RLS, storage policies.
- [x] Squelette Next.js + TypeScript + Tailwind.
- [x] Clients Supabase (browser/server/middleware).
- [x] Garde de rÃ´le (middleware + routing).
- [ ] Installer Node.js LTS et vÃ©rifier `npm install` / `npm run typecheck`.

## Phase 2 â€” Base de donnÃ©es (Ã  appliquer)
- [ ] CrÃ©er projet Supabase.
- [ ] Appliquer `0001_schema.sql`, `0002_functions.sql`, `0003_rls.sql`, `0004_storage.sql`.
- [ ] CrÃ©er le premier Ã©tablissement + admin plateforme (script SQL manuel documentÃ©).
- [ ] Tests RLS manuels (voir `docs/permissions.md`).

## Phase 3 â€” Authentification
- [x] Login email/mot de passe (UI + action).
- [x] Inscription par invitation (RPC `accept_invitation`).
- [x] Callback OAuth/PKCE.
- [x] Reset mot de passe.
- [ ] Activer Google OAuth dans Supabase (config console).
- [ ] Page "compte en attente / pas d'invitation" claire.
- [ ] Tests : invitation expirÃ©e, rÃ©utilisÃ©e, mauvais rÃ´le, double rattachement.

## Phase 4 â€” Administration scolaire
- [ ] CRUD cycles/niveaux/filiÃ¨res/campus/annÃ©es scolaires.
- [ ] CRUD classes (illimitÃ©, paginÃ©, recherche).
- [ ] CRUD matiÃ¨res + rattachement classe-matiÃ¨re.
- [ ] Gestion Ã©lÃ¨ves (liste paginÃ©e, recherche serveur, statut, invitation).
- [ ] Gestion professeurs + affectations.
- [ ] Import CSV/Excel (aperÃ§u, validation, doublons, rapport d'erreurs).
- [ ] Journal d'audit visible (lecture seule).

## Phase 5 â€” Espace Ã©lÃ¨ve
- [ ] Accueil (donnÃ©es rÃ©elles : classe, devoirs, notes publiÃ©es, annonces).
- [ ] MatiÃ¨res de l'Ã©lÃ¨ve (depuis inscriptions -> class_subjects).
- [ ] DÃ©tail matiÃ¨re (onglets Discussion/Devoirs/Travaux/Ressources).
- [ ] Liste devoirs avec filtres et statut calculÃ©.
- [ ] Notes + moyennes (selon rÃ¨gles publiÃ©es) + objectif personnel.
- [ ] Profil (pseudo, langue, prÃ©fÃ©rences notifications).

## Phase 6 â€” Espace professeur
- [ ] Accueil (classes affectÃ©es, travaux Ã  corriger).
- [ ] Mes classes / dÃ©tail classe / liste Ã©lÃ¨ves paginÃ©e.
- [ ] CrÃ©ation/Ã©dition/publication de devoirs.
- [ ] File des travaux reÃ§us + correction (commentaire, note, statut).
- [ ] Saisie notes en tableau + publication.

## Phase 7 â€” Communication
- [ ] Messages temps rÃ©el (Supabase Realtime, filtrÃ© par canal).
- [ ] PiÃ¨ces jointes messages (Storage privÃ©).
- [ ] Notifications in-app + prÃ©fÃ©rences.
- [ ] Notifications push (PWA) selon compatibilitÃ© navigateur.
- [ ] ModÃ©ration (verrouillage canal, suppression message, audit).

## Phase 8 â€” Devoirs & photos
- [ ] Upload multi-photos avec compression client (canvas) + aperÃ§u.
- [ ] Barre de progression / gestion d'erreur rÃ©seau.
- [ ] Remplacement avant date limite si autorisÃ©.
- [ ] TÃ©lÃ©chargement prof (URLs signÃ©es).
- [ ] Statuts : non envoyÃ© / reÃ§u / en retard / Ã  corriger / corrigÃ©.

## Phase 9 — Ressources
- [ ] Ressources (liens/PDF/YouTube) par matière/niveau.
- [ ] Permissions d'accès cohérentes avec les matières/classes.

## Phase 10 â€” PWA & optimisation
- [x] Manifest + icÃ´nes + meta installable.
- [x] Service worker minimal (cache statique).
- [ ] StratÃ©gie offline plus fine (brouillons).
- [ ] Tests mobile (petit Ã©cran, connexion lente).
- [ ] Optimisation requÃªtes/index manquants.

## Phase 11 â€” Tests & dÃ©ploiement
- [ ] Tests automatisÃ©s (unitaires utilitaires + intÃ©gration RLS via Supabase local/CI).
- [ ] Tests de charge sur listes paginÃ©es.
- [ ] DÃ©ploiement Vercel + variables d'env.
- [ ] Sauvegardes Supabase + procÃ©dure restauration.
- [ ] Documentation finale (admin/prof/Ã©lÃ¨ve).

## Ordre recommandÃ© immÃ©diat

1. Installer Node.js LTS.
2. `npm install` puis `npm run typecheck`.
3. CrÃ©er projet Supabase et appliquer migrations.
4. CrÃ©er le premier `platform_admin` (SQL manuel).
5. Configurer `.env.local`.
6. Tester login + invitation + redirection par rÃ´le.
7. ImplÃ©menter Phase 4 (admin) car elle dÃ©bloque toutes les autres.

