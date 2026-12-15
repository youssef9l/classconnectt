# Permissions & sÃ©curitÃ© â€” ClassConnect

## 1. ModÃ¨le

La sÃ©curitÃ© est appliquÃ©e Ã  **trois niveaux** :

1. **PostgreSQL RLS** (source de vÃ©ritÃ©) â€” `supabase/migrations/0003_rls.sql`.
2. **Storage policies** (fichiers privÃ©s) â€” `supabase/migrations/0004_storage.sql`.
3. **Middleware + UI** (UX uniquement) â€” redirige, masque les menus ; ne remplace jamais RLS.

## 2. Helpers (SECURITY DEFINER, schema `app`)

| Fonction | RÃ´le |
|---|---|
| `app.my_profile_role()` | rÃ´le du user courant (actif) |
| `app.my_school_id()` | Ã©tablissement du user courant |
| `app.is_platform_admin()` | admin plateforme |
| `app.is_school_admin(school_id)` | admin de l'Ã©tablissement (ou platform admin) |
| `app.is_school_member(school_id)` | membre actif de l'Ã©tablissement |
| `app.is_enrolled_in_class(class_id)` | Ã©lÃ¨ve inscrit actif |
| `app.teaches_class(class_id)` | professeur affectÃ© Ã  la classe / PP |
| `app.can_access_class(class_id)` | admin Ã©cole OU enseigne OU inscrit OU PP |
| `app.teaches_class_subject(cs_id)` | professeur affectÃ© Ã  cette matiÃ¨re-classe |
| `app.is_teacher_of_assignment(id)` | professeur de l'affectation du devoir (ou admin Ã©cole) |
| `app.can_view_submission(id)` | Ã©lÃ¨ve propriÃ©taire OU prof de la matiÃ¨re OU admin Ã©cole |
| `app.can_access_channel(id)` | selon type (classe/matiÃ¨re/privÃ©) |
| `app.can_view_student_profile(id)` | soi-mÃªme OU admin Ã©cole OU prof d'une classe de l'Ã©lÃ¨ve |
| `app.can_see_announcement(id)` | auteur/admin OU ciblage correspondant |

Toutes sont `STABLE SECURITY DEFINER` avec `search_path = public, pg_temp`.

## 3. Matrice (rÃ©sumÃ©)

| Ressource | student | teacher | school_admin | platform_admin |
|---|---|---|---|---|
| schools | lecture son Ã©cole | lecture son Ã©cole | lecture/maj son Ã©cole | CRUD |
| structure (cyclesâ†’classes) | lecture | lecture | CRUD son Ã©cole | lecture |
| profiles (pseudo/avatar) | lecture mÃªme Ã©cole, maj soi | idem | idem + modÃ©ration statut | global |
| student_profiles (identitÃ©) | soi-mÃªme | Ã©lÃ¨ves de ses classes | Ã©cole | non routinier |
| teacher_profiles | membres Ã©cole | soi-mÃªme / Ã©cole | Ã©cole | non routinier |
| enrollments | ses inscriptions | classes enseignÃ©es | CRUD Ã©cole | â€” |
| teacher_assignments | lecture (contexte classe) | les siennes | CRUD Ã©cole | â€” |
| invitations | â€” | â€” | CRUD Ã©cole | â€” |
| channels/messages | canaux accessibles | canaux accessibles | modÃ©ration Ã©cole | â€” |
| assignments | publiÃ©s de ses classes | CRUD ses matiÃ¨res | lecture/gestion Ã©cole | â€” |
| submissions/files | ses propres travaux | travaux de ses matiÃ¨res | Ã©cole | â€” |
| grades | **ses notes publiÃ©es uniquement** | notes de ses classes/matiÃ¨res | Ã©cole | â€” |
| grades_history | â€” | â€” | lecture Ã©cole | lecture |
| announcements | ciblÃ©es pour lui | ciblÃ©es/crÃ©ation | CRUD Ã©cole | â€” |
| notifications/preferences | les siennes | les siennes | les siennes | les siennes |
| student_goals | les siens | â€” | lecture | â€” |
| activity/audit logs | â€” | â€” | lecture Ã©cole | lecture |

## 4. Invariants critiques

- Un Ã©lÃ¨ve **ne peut pas** lire les notes d'un autre Ã©lÃ¨ve (RLS `grades_select` : `student_id = auth.uid() and is_published = true`).
- Un Ã©lÃ¨ve **ne peut pas** lire les travaux d'un autre Ã©lÃ¨ve (`can_view_submission`).
- Un professeur **ne peut pas** accÃ©der aux classes non affectÃ©es (`teaches_class` / `teaches_class_subject`).
- Un admin scolaire **ne peut pas** accÃ©der aux donnÃ©es d'un autre Ã©tablissement (`school_id` vÃ©rifiÃ© partout).
- Personne ne peut s'auto-promouvoir (trigger `protect_profile_fields`).
- Les journaux `audit_logs` / `grades_history` sont append-only (pas de policy d'Ã©criture client).
- Les fichiers sont privÃ©s ; l'accÃ¨s Storage suit la mÃªme logique d'appartenance.

## 5. DonnÃ©es personnelles (Maroc, loi 09-08 / CNDP)

Mesures prÃ©vues dans la conception :
- Minimisation : pseudo sÃ©parÃ© de l'identitÃ© officielle.
- AccÃ¨s restreint aux donnÃ©es des mineurs.
- Pas d'exposition publique des fichiers scolaires.
- Journalisation des actions sensibles (admin, notes).
- DurÃ©es de conservation / suppression / rectification : Ã  dÃ©finir dans la politique de confidentialitÃ© validÃ©e par l'Ã©tablissement.
- PublicitÃ©s (si activÃ©es) : non personnalisÃ©es, hors espaces sensibles, dÃ©sactivables.

> Ã€ complÃ©ter avec l'avis juridique de l'Ã©tablissement et les formalitÃ©s CNDP applicables avant mise en production rÃ©elle.

## 6. Tests de sÃ©curitÃ© Ã  exÃ©cuter (obligatoires)

- [ ] Ã‰lÃ¨ve A ne peut pas lire notes/travaux de l'Ã©lÃ¨ve B.
- [ ] Ã‰lÃ¨ve ne peut pas accÃ©der Ã  une classe oÃ¹ il n'est pas inscrit.
- [ ] Prof ne peut pas lire les travaux d'une classe non affectÃ©e.
- [ ] Prof ne peut pas modifier une note d'une classe non affectÃ©e.
- [ ] Admin Ã©cole A ne peut pas lire l'Ã©cole B.
- [ ] Un utilisateur ne peut pas changer son `role`/`school_id`/`status` via l'API.
- [ ] Une invitation prof ne peut pas Ãªtre utilisÃ©e pour devenir admin plateforme.
- [ ] Un fichier submission n'est pas tÃ©lÃ©chargeable par un utilisateur non autorisÃ©.
- [ ] Les notes non publiÃ©es sont invisibles pour l'Ã©lÃ¨ve.
- [ ] Le RPC `accept_invitation` refuse un code expirÃ©/rÃ©utilisÃ©.
