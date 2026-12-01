# AGENTS.md — Règles pour l'agent de développement

> À placer à la **racine du dépôt**, à côté de `docs/ARCHITECTURE.md` (fichier `ARCHITECTURE_SECURE_ANTIGRAVITY.md` renommé).
> Si ton outil lit un autre nom (`GEMINI.md`, `.agent/rules/`), copie ce contenu sous ce nom.

## 1. Source de vérité

- L'architecture complète est dans **`docs/ARCHITECTURE.md`**. La lire en entier avant toute action.
- En cas de conflit entre une demande ponctuelle et ce document, **ne pas improviser** : signaler le conflit et proposer une option dans un ADR (`docs/adr/`).
- Tant qu'une décision de la section 15 d'ARCHITECTURE.md est ouverte, appliquer l'option **la plus restrictive** et la consigner dans un ADR.

## 2. Projet en une phrase

Plateforme institutionnelle (communauté / collectivité, événement Gamou à fort pic de trafic) avec trois applications séparées : **site public** (lecture seule, FR/EN), **portail citoyen** (données personnelles), **back-office** (agents). Monorepo pnpm + Turborepo, Next.js App Router, TypeScript strict, PostgreSQL + Prisma, Keycloak (OIDC).

## 3. Règles absolues (jamais enfreindre)

1. Aucun secret dans le code, les tests, les fixtures, les logs ou Git. Variables d'environnement validées par `packages/config` (Zod), l'application refuse de démarrer sinon.
2. Ne jamais désactiver ou contourner une protection (CSP, validation, authentification, RLS, rate limit) pour faire passer un test ou une démo. En cas de blocage : s'arrêter et le signaler.
3. Aucune requête SQL concaténée. Prisma uniquement ; `$queryRaw` seulement via template paramétré, avec justification en commentaire.
4. Aucun `dangerouslySetInnerHTML` sans `sanitize()` de `@app/security`. Contenu riche stocké en JSON structuré, pas en HTML brut.
5. Toute entrée est validée côté serveur par Zod en `.strict()`, même si le client valide déjà.
6. Toute mutation (POST/PUT/PATCH/DELETE, Server Action) passe par `secureAction()` : rate limit → CSRF → authN → authZ (rôle **et** ressource) → Zod → transaction `withActor` → audit.
7. Identifiants publics : UUID v7 ou CUID2, jamais d'entiers séquentiels.
8. Aucune donnée personnelle en clair dans les logs (utiliser des identifiants opaques).
9. Aucune nouvelle dépendance sans justification dans la PR (maintenance, licence, poids transitif). Lockfile figé.
10. `apps/public` n'a **aucun droit d'écriture** en base et n'importe pas les schémas `citizen` ni `admin`.
11. Données hors production = **synthétiques uniquement**.
12. En cas de doute entre commodité et sécurité : choisir la sécurité et documenter.

## 3 bis. Ce que l'agent ne doit pas faire sans demande explicite

- Modifier la CI, les règles de protection de branche, l'infra (`infra/`) ou les politiques de sécurité.
- Appliquer une migration sur une base autre que locale/jetable.
- Lancer des commandes destructrices (`rm -rf`, `DROP`, `git push --force`, `git reset --hard` sur une branche partagée).
- Appeler des services externes réels (Power BI, Microsoft 365, e-mail) : utiliser des mocks en développement.
- Installer des paquets globalement ou exécuter des scripts d'installation distants (`curl | sh`).

## 4. Méthode de travail

1. **Un plan d'abord** : avant de coder une phase, produire un plan court (fichiers à créer, risques, tests) et l'enregistrer dans `docs/adr/` ou la PR.
2. **Phase par phase** (voir §7). Ne pas commencer la phase N+1 tant que les critères d'acceptation de la phase N ne sont pas verts.
3. **Petits commits** conventionnels (`feat:`, `fix:`, `chore:`, `test:`, `docs:`), une PR par sujet cohérent.
4. **Tests de sécurité en même temps que le code**, pas après (voir §6).
5. À la fin de chaque phase : mettre à jour `docs/`, `SECURITY.md` et `docs/threat-model.md`, puis lister explicitement ce qui reste à faire et ce qui n'a **pas** pu être vérifié.
6. Ne jamais déclarer un critère d'acceptation « rempli » sans avoir exécuté la commande ou le test qui le prouve. Montrer la sortie.

## 5. Conventions de code

- TypeScript `strict`, `noUncheckedIndexedAccess`. `any` interdit (erreur ESLint). Pas de `// @ts-ignore` sans commentaire justifié.
- Server Components par défaut ; `"use client"` seulement si nécessaire.
- Frontières de dépendances appliquées par lint : `apps/* → packages/domains/* → packages techniques`. Les domaines ne s'importent pas entre eux.
- Erreurs : messages génériques côté client, détails dans les logs avec un `request_id`.
- Langue : code, commentaires, commits en **anglais** ; contenus et documentation métier en **français** ; interface FR (défaut) + EN via i18n.
- Accessibilité WCAG 2.1 AA pour toute interface (labels, contrastes, navigation clavier).
- Nommage : fichiers en `kebab-case`, composants en `PascalCase`, schémas Zod suffixés `Schema`.

## 6. Commandes (à adapter une fois le dépôt initialisé)

```bash
pnpm install --frozen-lockfile   # installation (jamais sans lockfile en CI)
pnpm dev                         # développement
pnpm lint                        # ESLint (+ règles sécurité et frontières)
pnpm typecheck                   # tsc --noEmit
pnpm test                        # unitaires (Vitest)
pnpm test:integration            # Testcontainers : RLS, audit, rôles DB
pnpm test:e2e                    # Playwright
pnpm audit                       # dépendances
gitleaks detect                  # secrets
```

Une PR n'est prête que si **lint, typecheck, tests et scans sont verts**.

## 7. Plan de réalisation et prompts de lancement

> Copier-coller le prompt de la phase en cours dans Antigravity. Ne lancer la phase suivante qu'après validation humaine.

### Phase 1 — Fondations

```
Lis AGENTS.md et docs/ARCHITECTURE.md en entier. Réalise UNIQUEMENT la Phase 1 (Fondations).
D'abord, propose un plan (fichiers, outils, risques) et attends ma validation.
Livrables : monorepo pnpm+Turborepo, TypeScript strict, ESLint avec règles sécurité et frontières de dépendances,
packages/config (validation Zod des variables d'environnement), Dockerfiles non-root, CI avec scans
(lint, typecheck, tests, gitleaks, audit des dépendances, Trivy), SECURITY.md, docs/threat-model.md initial (STRIDE).
Critères d'acceptation à PROUVER par des commandes exécutées : pipeline vert ; build impossible si une variable manque ;
gitleaks bloque un faux secret de test ; une violation de frontière de dépendances fait échouer le lint.
Termine par un compte rendu : ce qui est fait, ce qui reste, ce qui n'a pas pu être vérifié.
```

### Phase 2 — Données et identité

```
Réalise UNIQUEMENT la Phase 2 (Données et identité) d'après docs/ARCHITECTURE.md §5 et §6.
Livrables : packages/db (3 schémas public_content / citizen / admin, rôles PostgreSQL distincts, RLS forcée sur citizen,
helper withActor() qui positionne l'identité dans chaque transaction), migrations Prisma, Keycloak local via Docker Compose
(realms citizens et staff, MFA obligatoire sur staff), packages/auth (OIDC, sessions, authorize() rôle + ressource),
packages/audit (table append-only chaînée par hachage).
Critères d'acceptation à prouver avec des tests d'intégration Testcontainers :
un citoyen A ne peut jamais lire ni écrire les données du citoyen B ; une requête sur citizen hors withActor échoue ;
le rôle app_public_ro ne peut rien écrire ni lire citizen/admin ; UPDATE et DELETE sur audit_log échouent ;
la chaîne d'audit détecte une altération.
```

### Phase 3 — Socle de sécurité applicative

```
Réalise UNIQUEMENT la Phase 3 d'après docs/ARCHITECTURE.md §9.
Livrables : packages/security (secureAction, CSRF, rate limiting Redis, sanitize, en-têtes et CSP avec nonce,
chiffrement AES-256-GCM par champ avec key_id et rotation, hash aveugle HMAC pour recherche),
packages/validation, packages/storage (pipeline d'upload : quarantaine, scan ClamAV, vérification du type réel,
suppression EXIF, URLs signées courtes).
Critères d'acceptation à prouver : CSP sans unsafe-inline ni unsafe-eval ; fichier de test EICAR rejeté ;
fichier à extension falsifiée rejeté ; rate limit effectif ; rotation de clé de chiffrement testée ;
un champ inconnu dans un body est rejeté (mass-assignment).
```

### Phase 4 — Site public

```
Réalise UNIQUEMENT la Phase 4 d'après docs/ARCHITECTURE.md §10 et §13.
Livrables : apps/public FR/EN (i18n, SEO, WCAG 2.1 AA), modules Actualités, Agenda, Patrimoine, Projets, Gamou,
Investissement, Cartographie (tuiles OSM via proxy/cache interne), ISR avec revalidation à la demande,
page de repli statique indépendante.
Critères d'acceptation à prouver : l'application ne peut effectuer aucune écriture en base (test) ;
Lighthouse >= 90 (performance, accessibilité, bonnes pratiques) ; aucune requête du navigateur vers un domaine tiers
pour les tuiles ; bascule vers la page de repli démontrée.
```

### Phase 5 — Back-office

```
Réalise UNIQUEMENT la Phase 5 d'après docs/ARCHITECTURE.md §5.4 et §13.
Livrables : apps/admin (domaine séparé), gestion des contenus, workflow draft -> in_review -> approved -> published,
gestion des rôles, consultation de l'audit, éditeur riche à contenu structuré (JSON).
Critères d'acceptation à prouver : impossible de valider son propre contenu (vérifié au niveau service ET contrainte en base) ;
MFA exigé pour toute session staff ; chaque action sensible apparaît dans l'audit ;
tests anti-IDOR verts sur toutes les routes avec identifiant.
```

### Phase 6 — Portail citoyen

```
Réalise UNIQUEMENT la Phase 6 d'après docs/ARCHITECTURE.md §6 et §9.4.
Livrables : apps/portal, inscription et connexion via Keycloak, formulaires et dossiers (champs sensibles chiffrés),
participation (une réponse par compte et par campagne, contrainte en base), export JSON des données personnelles,
suppression/anonymisation du compte, consentement versionné et révocable.
Critères d'acceptation à prouver : isolation entre citoyens ; export et suppression fonctionnels ;
aucun log contenant une donnée personnelle en clair (test de redaction) ; messages identiques pour compte inexistant
et mauvais mot de passe (anti-énumération).
```

### Phase 7 — Intégrations

```
Réalise UNIQUEMENT la Phase 7 d'après docs/ARCHITECTURE.md §9.6.
Livrables : packages/integrations (Power BI en lecture seule sur vues agrégées dédiées, Microsoft 365 avec permissions minimales,
e-mail avec SPF/DKIM/DMARC documentés), egress limité à une liste blanche d'hôtes. Utilise des mocks en développement.
Critères d'acceptation à prouver : une requête vers une URL interne ou une IP privée est refusée (SSRF) ;
Power BI n'accède à aucune table du schéma citizen ; aucun secret hors du coffre-fort / des variables validées.
```

### Phase 8 — Durcissement et mise en production

```
Réalise UNIQUEMENT la Phase 8 d'après docs/ARCHITECTURE.md §10, §11 et §13.
Livrables : scénario de charge k6 (10x le trafic nominal), job de restauration de sauvegarde automatisé,
runbooks (incident, défacement, restauration, rotation de clés), supervision et alertes (connexions admin anormales,
exports massifs, pics d'erreurs), DAST OWASP ZAP en recette, checklist de pré-production.
Critères d'acceptation à prouver : restauration réussie dans le RTO défini ; aucune vulnérabilité critique ou haute ouverte ;
rapport de charge archivé. Prépare le dossier pour le pentest indépendant et la validation CDP / juridique.
```

## 8. Définition de « terminé » (toute PR)

- [ ] Entrées validées côté serveur (Zod `.strict()`)
- [ ] Autorisation rôle + ressource vérifiée et testée, y compris le cas « autre utilisateur »
- [ ] Mutation via `secureAction()` et événement d'audit émis
- [ ] Aucune donnée personnelle dans les logs, aucun secret, aucune dépendance non justifiée
- [ ] Tests unitaires et d'intégration ajoutés ; lint, typecheck et scans verts
- [ ] Documentation et threat model mis à jour si une surface d'attaque change
- [ ] Accessibilité vérifiée pour toute modification d'interface

## 9. En cas de problème

- **Test qui échoue à cause d'une règle de sécurité** : corriger le code, jamais la règle.
- **Ambiguïté de spécification** : poser la question avant de coder, ou prendre l'option la plus restrictive et ouvrir un ADR.
- **Vulnérabilité découverte** : ne pas la corriger en silence. La documenter dans `SECURITY.md`, ouvrir un correctif dédié et le signaler.
