# Architecture â€” ClassConnect

## 1. Objectif

Application web scolaire multi-Ã©tablissements (PWA) pour gÃ©rer classes, matiÃ¨res, devoirs, travaux photo, notes, annonces et discussions, avec isolation stricte des donnÃ©es.

## 2. Principes

- **Multi-tenant par Ã©tablissement** : toute donnÃ©e scolaire porte `school_id` (ou s'y rattache par FK). Les politiques RLS filtrent par Ã©tablissement.
- **Pas de structure fixe** : cycles/niveaux/filiÃ¨res/classes/matiÃ¨res/affectations sont des lignes en base, crÃ©Ã©es par l'administration.
- **Autorisations en base** : RLS PostgreSQL + politiques Storage. Le frontend sert Ã  l'UX, pas Ã  la sÃ©curitÃ©.
- **SÃ©paration identitÃ© publique / officielle** : `profiles` contient le pseudo/avatar (visible dans les espaces partagÃ©s). `student_profiles` / `teacher_profiles` contiennent nom/prÃ©nom officiels (accÃ¨s restreint).
- **Fichiers privÃ©s** : buckets Storage privÃ©s, URLs signÃ©es cÃ´tÃ© serveur, chemin prÃ©fixÃ© par `school_id`.
- **Ã‰volutivitÃ©** : index sur colonnes de recherche/filtre, pagination obligatoire sur les listes, requÃªtes bornÃ©es (`limit`), pas de chargement massif.

## 3. Stack

| Couche | Technologie |
|---|---|
| UI | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS |
| Composants | Composants maison (`src/components/ui`) style shadcn/ui |
| Auth | Supabase Auth (email/mot de passe + Google OAuth) |
| DonnÃ©es | PostgreSQL (Supabase) |
| Temps rÃ©el | Supabase Realtime (messages/notifications) â€” Ã  brancher |
| Fichiers | Supabase Storage (privÃ©) |
| HÃ©bergement | Vercel (free tier) / Ã©quivalent Node |
| PWA | Manifest + Service Worker |

## 4. ModÃ¨le de domaine (rÃ©sumÃ©)

```
School -> Campus -> AcademicYear
School -> Cycle -> Level -> Track
Class(Level, Track?, Campus, AcademicYear) -> ClassSubject(Subject)
Profile(auth.users) -> StudentProfile / TeacherProfile
Enrollment(Student, Class, AcademicYear)
TeacherAssignment(Teacher, ClassSubject, AcademicYear)

Channel(class_general|subject) -> Message -> MessageAttachment
Assignment(ClassSubject, Teacher) -> Submission(Student) -> SubmissionFile / SubmissionFeedback
GradeCategory / GradePeriod -> Grade(Student, Subject, Class, Period)
Announcement -> AnnouncementTarget
Notification / NotificationPreference
StudentGoal
ActivityLog / AuditLog
Invitation
```

Voir `supabase/migrations/0001_schema.sql` pour le schÃ©ma complet.

## 5. RÃ´les

| RÃ´le | PÃ©rimÃ¨tre |
|---|---|
| `student` | Ses classes inscrites, ses devoirs, ses propres notes/travaux, ses conversations |
| `teacher` | Uniquement les classes/matiÃ¨res qui lui sont affectÃ©es (via `teacher_assignments`) |
| `school_admin` | Tout son Ã©tablissement (gestion, affectations, stats, invitations) |
| `platform_admin` | Gestion des Ã©tablissements/paramÃ¨tres globaux ; pas d'accÃ¨s routinier au contenu privÃ© des Ã©lÃ¨ves |

Le rÃ´le est stockÃ© dans `public.profiles.role` et protÃ©gÃ© par un trigger (`protect_profile_fields`) : un utilisateur ne peut pas modifier son propre rÃ´le/Ã©tablissement/statut.

## 6. Flux d'inscription sÃ©curisÃ©

1. L'admin crÃ©e une `invitation` (rÃ´le + Ã©cole + classe optionnelle + code).
2. L'utilisateur crÃ©e un compte Auth (email/mdp ou Google).
3. L'utilisateur saisit le code d'invitation.
4. La RPC `accept_invitation(code, first_name, last_name)` (SECURITY DEFINER) :
   - vÃ©rifie le code (non expirÃ©, usages restants) ;
   - attribue le rÃ´le/Ã©cole **depuis l'invitation** (jamais depuis le client) ;
   - crÃ©e le profil Ã©lÃ¨ve/prof ;
   - crÃ©e l'inscription si une classe est liÃ©e ;
   - incrÃ©mente `used_count`.

Un Ã©lÃ¨ve ne peut donc jamais devenir professeur par le formulaire.

## 7. Structure des routes (App Router)

```
src/app/
  (public)/login, inscription, mot-de-passe-oublie, confidentialite, conditions
  auth/callback/route.ts                 # Ã©change code OAuth/PKCE
  (student)/accueil, matieres, devoirs, notes, messages, notifications, profil
  (teacher)/enseignant/accueil, classes, travaux, messages, profil
  (admin)/admin/tableau-de-bord, eleves, professeurs, classes, matieres, affectations, annonces, parametres
  (platform)/plateforme/tableau-de-bord, etablissements
```

Le `middleware.ts` rafraÃ®chit la session Supabase et applique les redirections par rÃ´le (le contrÃ´le rÃ©el reste en RLS).

## 8. Stockage fichiers

Buckets privÃ©s : `avatars`, `submissions`, `messages`, `assignments`, `resources`, `announcements`.

Convention de chemin :
- `submissions/{school_id}/{class_id}/{assignment_id}/{student_id}/{filename}`
- `messages/{school_id}/{channel_id}/{message_id}/{filename}`
- `assignments/{school_id}/{class_id}/{assignment_id}/{filename}`
- `avatars/{profile_id}/{filename}`

Les policies Storage vÃ©rifient l'appartenance via les helpers `app.*`.

## 9. Performance & passage Ã  l'Ã©chelle

- Index sur FK et colonnes de filtre (`school_id`, `class_id`, `student_id`, `created_at`...).
- Pagination cÃ´tÃ© serveur (range/curseur) sur toutes les listes.
- Pas de `select *` sans limite sur les tables volumineuses.
- Comptages via requÃªtes agrÃ©gÃ©es (`head: true, count: 'exact'`) ou vues dÃ©diÃ©es.
- Fichiers hors DB, compression images cÃ´tÃ© client avant upload (Ã  implÃ©menter dans le module devoirs).
- Realtime ciblÃ© par canal (filtre `channel_id`), pas d'abonnement global.

## 10. Limites connues (Ã  traiter)

- Les politiques Storage pour `submissions/assignments/messages` s'appuient sur des segments de chemin ; les RLS tables restent la source de vÃ©ritÃ© (l'URL signÃ©e ne suffit pas sans droit).
- L'import CSV/Excel, la messagerie temps réel, l'upload photo compressé et la génération PWA offline avancée sont des phases suivantes (voir plan).
- Les quotas Supabase/Vercel free tier doivent Ãªtre surveillÃ©s avant montÃ©e en charge rÃ©elle.

