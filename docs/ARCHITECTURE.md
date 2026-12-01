# SPÉCIFICATION D'ARCHITECTURE SÉCURISÉE — Plateforme institutionnelle (Gamou)

> Document destiné à l'agent de développement (Antigravity). À placer à la racine du dépôt (`/docs/ARCHITECTURE.md`) et à référencer dans `AGENTS.md`.
> Langue de l'interface : FR (défaut) et EN. Code, commentaires et commits : anglais. Documentation métier : français.

---

## 0. Instructions pour l'agent (à lire en premier)

### 0.1 Règles absolues (jamais enfreindre)

1. **Ne jamais** écrire de secret, mot de passe, clé API ou token dans le code, les tests, les fixtures, les logs ou les fichiers versionnés. Tout passe par des variables d'environnement validées (voir §8).
2. **Ne jamais** désactiver une règle de sécurité (CSP, validation, authentification, RLS) pour « faire passer » un test ou une démo. Si un blocage apparaît, le signaler au lieu de contourner.
3. **Ne jamais** construire de requête SQL par concaténation. Prisma uniquement ; `$queryRaw` interdit sauf avec le tag template paramétré et une justification en commentaire.
4. **Ne jamais** utiliser `dangerouslySetInnerHTML` sans passage par `sanitize()` du package `@app/security`.
5. **Ne jamais** faire confiance à une donnée client : tout est validé côté serveur avec Zod, même si le client valide déjà.
6. **Ne jamais** exposer directement un identifiant séquentiel : utiliser des UUID v7 ou CUID2.
7. **Ne jamais** logger de donnée personnelle en clair (nom, e-mail, téléphone, pièce d'identité). Logger des identifiants opaques.
8. **Ne jamais** ajouter une dépendance sans justification dans la PR (maintenance active, licence, nombre de dépendants transitifs). Versions figées par lockfile.
9. Toute **action de modification** (POST/PUT/PATCH/DELETE, Server Action) passe par le wrapper `secureAction()` (authentification + autorisation + validation + audit).
10. En cas de doute entre commodité et sécurité : **choisir la sécurité et documenter**.

### 0.2 Méthode de travail

- Travailler **phase par phase** (§13). Ne pas passer à la phase suivante tant que les critères d'acceptation de la phase en cours ne sont pas verts.
- Chaque phase produit : code, tests, documentation (`/docs`), et mise à jour de `SECURITY.md`.
- Écrire les tests de sécurité **en même temps** que la fonctionnalité (§11).
- Préférer le code simple et lisible à l'abstraction prématurée.

---

## 1. Contexte et objectifs

Plateforme institutionnelle d'une collectivité, avec trois surfaces :

| Surface | Public | Nature |
|---|---|---|
| **Site public** | Habitants, pèlerins, diaspora, investisseurs, médias | Lecture seule, FR/EN, très fort trafic (pics Gamou) |
| **Portail citoyen** | Citoyens authentifiés | Formulaires, suivi de dossiers, participation (données personnelles) |
| **Back-office** | Agents et administrateurs | Gestion de contenus, validation, administration |

**Domaines métier** : Projets, Actualités, Agenda, Patrimoine, Gamou, Investissement, Participation, Cartographie, Médias.

**Intégrations** : OpenStreetMap (tuiles), Power BI (lecture seule), Microsoft 365, stockage médias, e-mail transactionnel.

**Menaces prioritaires** : défacement et désinformation, DDoS pendant le Gamou, vol de données personnelles, compromission de compte admin, abus de formulaires (spam, faux comptes, manipulation de la participation), uploads malveillants, attaque de la chaîne d'approvisionnement (npm).

**Conformité** : loi sénégalaise n° 2008-12 sur les données personnelles (autorité : CDP) ; RGPD pour les utilisateurs de la diaspora en UE. Minimisation, consentement, durées de rétention, droits d'accès/rectification/suppression.

---

## 2. Principes d'architecture

1. **Monolithe modulaire**, pas de microservices (équipe réduite, surface d'attaque réduite). Les modules métier sont isolés par package avec des frontières strictes.
2. **Trois applications déployées séparément** (domaines, processus et droits distincts) : une faille sur le public ne doit pas donner accès au back-office.
3. **Public statique d'abord** : ISR + cache CDN. Le site public ne détient aucun droit d'écriture en base.
4. **Défense en profondeur** : WAF → application → autorisation → base (RLS). Chaque couche suppose que la précédente a échoué.
5. **Moindre privilège** : un rôle de base de données par application, un compte de service par intégration.
6. **Zéro confiance interne** : l'autorisation est vérifiée dans la couche service, pas seulement dans l'UI ou le routeur.
7. **Tout ce qui est sensible est tracé** (audit immuable).

---

## 3. Vue d'ensemble

```
                          INTERNET
   Habitants | Pèlerins | Diaspora | Investisseurs | Médias
                             │
                             ▼
┌───────────────────────────────────────────────────────────────┐
│ EDGE : CDN + WAF (OWASP CRS) + anti-DDoS + rate limiting + bot │
│ TLS 1.3 · HSTS preload · page de repli statique (Gamou)        │
└──────┬─────────────────────┬─────────────────────┬────────────┘
       │ www.exemple.sn      │ compte.exemple.sn   │ admin.exemple.sn
       ▼                     ▼                     ▼
┌──────────────┐    ┌────────────────┐    ┌──────────────────────┐
│ apps/public  │    │ apps/portal    │    │ apps/admin           │
│ Next.js      │    │ Next.js        │    │ Next.js              │
│ ISR/statique │    │ SSR + sessions │    │ SSR + sessions       │
│ lecture seule│    │ citoyens       │    │ accès VPN/allow-list │
│              │    │                │    │ MFA obligatoire      │
└──────┬───────┘    └───────┬────────┘    └──────────┬───────────┘
       │                    │                        │
       │            ┌───────▼────────────────────────▼───────┐
       │            │ IdP OIDC (Keycloak) : realms séparés    │
       │            │ citizens | staff · MFA · sessions courtes│
       │            └───────┬────────────────────────┬────────┘
       │                    │                        │
       ▼                    ▼                        ▼
┌───────────────────────────────────────────────────────────────┐
│ packages/* : MODULES MÉTIER (monolithe modulaire)             │
│ domain-projects · news · agenda · heritage · gamou · invest · │
│ participation · maps · media   +   core: auth, audit, security │
│ Chaque appel: authN → authZ (rôle + ressource) → Zod → audit   │
└───────┬──────────────────┬──────────────────┬─────────────────┘
        ▼                  ▼                  ▼
┌──────────────┐   ┌───────────────┐   ┌──────────────────────┐
│ PostgreSQL   │   │ Object storage│   │ Egress gateway       │
│ réseau privé │   │ (S3-compat.)  │   │ OSM proxy · Power BI │
│ 3 schémas    │   │ bucket privé  │   │ M365 · e-mail        │
│ RLS · chiffré│   │ quarantaine → │   │ allow-list de hôtes  │
│ rôles séparés│   │ scan → public │   │ comptes de service   │
└──────────────┘   └───────────────┘   └──────────────────────┘

TRANSVERSE : Vault/Key Vault · logs structurés + audit immuable · SIEM/alertes
             · sauvegardes chiffrées testées · CI/CD sécurisé · IaC
```

---

## 4. Stack technique (versions à figer dans le lockfile)

| Domaine | Choix | Remarque |
|---|---|---|
| Langage | **TypeScript strict** (`strict`, `noUncheckedIndexedAccess`) | `any` interdit (règle ESLint en erreur) |
| Framework | **Next.js (App Router)**, dernière version stable LTS | Server Components par défaut, Server Actions via `secureAction()` |
| Monorepo | **pnpm workspaces + Turborepo** | `pnpm install --frozen-lockfile` en CI |
| Base | **PostgreSQL 16+** | Extensions : `pgcrypto`, `pg_trgm`, `postgis` (cartographie) |
| ORM | **Prisma** | Un client par application, voir §6 |
| Validation | **Zod** | Schémas partagés dans `packages/validation` |
| Authentification | **Keycloak (OIDC)** via `openid-client` ou Auth.js avec provider OIDC | Pas de gestion de mots de passe dans l'application |
| Autorisation | **RBAC + contrôle par ressource**, implémenté dans `packages/auth` | Voir §5 |
| Rate limiting | Redis (Upstash ou instance privée) + middleware | Clé = IP + identifiant de session |
| Stockage | S3-compatible (MinIO, Scaleway, AWS, etc.) | Bucket privé, URLs signées |
| Scan fichiers | **ClamAV** (service dédié) | Fichiers en quarantaine jusqu'au scan |
| Tests | Vitest, Playwright, Testcontainers | Voir §11 |
| Observabilité | OpenTelemetry + Pino (logs JSON) | Redaction des champs sensibles |
| Conteneurs | Docker, images **distroless/alpine**, utilisateur non-root | Images signées (cosign) |

---

## 5. Identité, authentification et autorisation

### 5.1 Deux realms séparés

| Realm | Population | Exigences |
|---|---|---|
| `citizens` | Citoyens, diaspora, pèlerins inscrits | Vérification e-mail, MFA optionnel (TOTP), connexion sociale possible, session 30 min inactivité / 8 h max |
| `staff` | Agents, éditeurs, administrateurs | **MFA obligatoire**, pas d'inscription libre, session 15 min inactivité / 8 h max, comptes nominatifs uniquement |

### 5.2 Rôles (staff)

| Rôle | Droits |
|---|---|
| `editor` | Crée et modifie des brouillons dans son périmètre |
| `reviewer` | Valide ou rejette. **Ne peut pas valider son propre contenu** |
| `publisher` | Publie un contenu validé |
| `case_officer` | Traite les dossiers citoyens du service qui lui est affecté |
| `admin` | Gestion des utilisateurs et paramètres. **Pas d'accès aux contenus citoyens par défaut** |
| `auditor` | Lecture seule des journaux d'audit |

Citoyens : rôle unique `citizen`, accès **uniquement à leurs propres ressources**.

### 5.3 Règle d'autorisation (à implémenter dans `packages/auth`)

Chaque opération métier appelle :

```ts
await authorize({ actor, action: 'dossier:read', resource: { type: 'dossier', id, ownerId, serviceId } });
```

L'autorisation combine **rôle + propriété de la ressource + périmètre de service**. Une vérification de rôle seule est insuffisante (risque IDOR). Retourner **404** (et non 403) quand l'existence d'une ressource ne doit pas être révélée.

### 5.4 Workflow de publication à deux niveaux

`draft → in_review → approved → published` (+ `rejected`, `archived`). Contraintes imposées côté service **et** par contrainte en base : `author_id <> reviewer_id`. Toute publication déclenche un événement d'audit et une revalidation ciblée du cache.

### 5.5 Sessions et cookies

- Cookies `HttpOnly; Secure; SameSite=Lax` (`Strict` pour le back-office), préfixe `__Host-`.
- Rotation du refresh token, révocation à la déconnexion et au changement de mot de passe.
- Protection CSRF sur toute mutation (token double-submit ou en-tête d'origine vérifié).
- Anti-énumération : messages et délais identiques pour « compte inexistant » et « mauvais mot de passe ».
- Verrouillage progressif après échecs répétés (délai exponentiel + alerte).

---

## 6. Données

### 6.1 Séparation en trois schémas

| Schéma | Contenu | Accès |
|---|---|---|
| `public_content` | Actualités, agenda, patrimoine, projets publiés, pages | Lu par `apps/public` (rôle `app_public_ro`, **SELECT uniquement**) |
| `citizen` | Comptes citoyens, dossiers, pièces, participation | `apps/portal` (`app_portal_rw`) et `case_officer` via `apps/admin` |
| `admin` | Utilisateurs staff, paramètres, workflow, **audit** | `apps/admin` uniquement (`app_admin_rw`) |

Chaque rôle de base ne voit que ses schémas. Le rôle `app_public_ro` ne peut ni écrire ni lire `citizen` et `admin`.

### 6.2 Row-Level Security (schéma `citizen`)

- RLS activée et **forcée** (`FORCE ROW LEVEL SECURITY`) sur toutes les tables du schéma.
- Politique par défaut : `owner_id = current_setting('app.current_user_id')::uuid`.
- Politique agent : accès si `service_id` correspond au périmètre de l'agent (`app.current_service_ids`).
- Prisma ne gère pas la RLS nativement : **chaque requête s'exécute dans une transaction** qui commence par `SELECT set_config('app.current_user_id', $1, true)`. Fournir un helper `withActor(actor, fn)` dans `packages/db`. Toute requête hors de ce helper sur le schéma `citizen` doit échouer (test obligatoire).

### 6.3 Chiffrement

- Au repos : chiffrement du volume/de la base par l'hébergeur (obligatoire).
- En transit : TLS partout, y compris entre l'application et la base (`sslmode=verify-full`).
- **Chiffrement applicatif par champ** (AES-256-GCM, clé en coffre-fort, rotation supportée via `key_id` stocké avec la valeur) pour : téléphone, adresse, numéro de pièce d'identité, contenu des justificatifs sensibles.
- Pour les recherches sur un champ chiffré : stocker un **hash aveugle** (HMAC-SHA256 avec clé dédiée) plutôt que d'indexer la valeur.

### 6.4 Modèle de base (extraits à implémenter)

Conventions : clés `uuid` (v7), `created_at`, `updated_at`, `deleted_at` (suppression logique pour contenus), `version` (verrouillage optimiste).

- `public_content.content_item` : `id, type, slug, locale, title, body, status, published_at, author_id, reviewer_id, seo`
- `citizen.account` : `id, idp_subject, email_hash, consent_version, consent_at, created_at`
- `citizen.dossier` : `id, owner_id, service_id, type, status, payload_encrypted, created_at`
- `citizen.document` : `id, dossier_id, owner_id, storage_key, mime, size, sha256, scan_status`
- `citizen.participation` : `id, owner_id, campaign_id, response, created_at` — **contrainte d'unicité** `(owner_id, campaign_id)`
- `admin.audit_log` : `id, ts, actor_id, actor_type, action, resource_type, resource_id, outcome, ip_hash, request_id, prev_hash, hash`

### 6.5 Audit immuable

- Table `audit_log` en **append-only** : `REVOKE UPDATE, DELETE` pour tous les rôles applicatifs, trigger qui rejette toute modification.
- **Chaînage de hachage** : `hash = SHA256(prev_hash || contenu)` pour détecter toute altération.
- Export périodique vers un stockage WORM ou un SIEM externe.
- Événements obligatoires : connexions (succès/échec), changements de rôle, lecture d'un dossier citoyen par un agent, export de données, publication/dépublication, suppression, accès refusé.

### 6.6 Rétention et droits des personnes

- Durées de conservation par type de donnée, définies dans `docs/retention.md`, appliquées par une tâche planifiée.
- Endpoints portail : export des données (JSON), rectification, suppression du compte (anonymisation des données qui doivent être conservées).
- Consentement versionné, horodaté, révocable.

### 6.7 Sauvegardes

- Quotidiennes, chiffrées, copie hors site, rétention 30 jours + mensuelles 12 mois.
- **Test de restauration automatisé mensuel** (job CI qui restaure dans un environnement jetable et vérifie l'intégrité).

---

## 7. Structure du dépôt

```
/
├─ AGENTS.md                  # règles pour l'agent (renvoie à ce document)
├─ SECURITY.md                # politique, signalement de vulnérabilités
├─ docs/
│  ├─ ARCHITECTURE.md         # ce document
│  ├─ threat-model.md         # STRIDE par surface
│  ├─ retention.md
│  ├─ runbooks/               # incident, défacement, restauration, rotation de clés
│  └─ adr/                    # décisions d'architecture
├─ apps/
│  ├─ public/                 # www — ISR, lecture seule
│  ├─ portal/                 # compte — citoyens
│  └─ admin/                  # admin — staff
├─ packages/
│  ├─ db/                     # Prisma, migrations, withActor(), clients par rôle
│  ├─ auth/                   # OIDC, sessions, authorize()
│  ├─ security/               # sanitize(), secureAction(), csrf, rate-limit, headers, crypto
│  ├─ validation/             # schémas Zod partagés
│  ├─ audit/                  # écriture et vérification de la chaîne d'audit
│  ├─ storage/                # upload sécurisé, URLs signées, scan
│  ├─ integrations/           # egress gateway : osm-proxy, powerbi, m365, mailer
│  ├─ config/                 # validation des variables d'environnement
│  ├─ ui/                     # composants accessibles (WCAG 2.1 AA)
│  └─ domains/
│     ├─ projects/ news/ agenda/ heritage/ gamou/
│     ├─ investment/ participation/ maps/ media/
├─ infra/                     # IaC (Terraform), Dockerfiles, politiques réseau
└─ .github/workflows/         # CI/CD (ou équivalent)
```

**Règle de dépendance** (appliquée par `eslint-plugin-boundaries` ou `dependency-cruiser`) :
`apps/* → domains/* → (db, auth, security, validation, audit, storage, integrations)`. Les domaines ne s'importent pas entre eux directement (passage par événements ou interfaces). `apps/public` **ne peut pas importer** `packages/db` en écriture ni les schémas `citizen`/`admin`.

---

## 8. Configuration et secrets

- `packages/config` valide **toutes** les variables d'environnement au démarrage avec Zod. L'application **refuse de démarrer** si une variable manque ou est invalide.
- Séparer variables publiques (`NEXT_PUBLIC_*`, jamais de secret) et privées. Test CI qui échoue si un secret apparaît dans le bundle client.
- Secrets fournis par le coffre-fort (Vault, Key Vault, ou secrets managés de l'hébergeur), injectés au runtime. `.env.example` sans valeur réelle ; `.env*` dans `.gitignore`.
- Rotation documentée (`docs/runbooks/rotation-secrets.md`) : clés de chiffrement, secrets OIDC, mots de passe de base, tokens d'intégration.
- Scan de secrets (gitleaks) en pre-commit **et** en CI.

---

## 9. Sécurité applicative

### 9.1 En-têtes HTTP (middleware Next.js, toutes apps)

```
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-{random}' 'strict-dynamic';
  style-src 'self' 'nonce-{random}'; img-src 'self' data: blob: https://media.exemple.sn;
  connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self';
  object-src 'none'; upgrade-insecure-requests
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(self), payment=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-site
```

Pas de `unsafe-inline` ni `unsafe-eval`. Tester la CSP en `Report-Only` avant application, avec endpoint de rapport.

### 9.2 `secureAction()` (obligatoire pour toute mutation)

Pipeline fixe : `rate limit → CSRF → authentification → autorisation → validation Zod → exécution transactionnelle (withActor) → audit → réponse normalisée`. Les erreurs renvoient des messages génériques au client, les détails vont dans les logs avec un `request_id`.

### 9.3 Validation et contenu riche

- Zod sur toute entrée (body, query, params, headers pertinents, formData). Schémas `.strict()` pour rejeter les champs inconnus (anti mass-assignment).
- Contenu riche (éditeur back-office) stocké en **format structuré** (JSON, type Tiptap/ProseMirror), rendu par composants React, **pas de HTML brut**. Si du HTML est inévitable : `sanitize()` basé sur une liste blanche stricte.

### 9.4 Anti-abus

- Rate limiting par route : authentification (strict), formulaires (modéré), lecture publique (large, géré surtout par le CDN).
- Captcha respectueux de la vie privée (Turnstile ou hCaptcha) sur inscription, contact et participation.
- Participation : un compte vérifié = une réponse par campagne (contrainte en base), détection de comptes en rafale (même IP/empreinte, créations rapprochées).

### 9.5 Uploads (pipeline obligatoire)

1. Client demande une **URL de dépôt signée** (durée 5 min, taille et type contraints).
2. Fichier déposé dans un bucket **de quarantaine** (non accessible publiquement).
3. Worker : vérification du **type réel** (magic bytes, pas l'extension), taille, scan ClamAV, suppression des métadonnées EXIF, calcul SHA-256.
4. Si propre : déplacement vers le bucket final, `scan_status = clean`. Sinon : suppression et audit.
5. Lecture uniquement par **URL signée à durée courte** (≤ 5 min) ; documents citoyens jamais publics.

Liste blanche : `image/jpeg`, `image/png`, `image/webp`, `application/pdf` (+ vidéo via service dédié si nécessaire). Tout le reste est refusé.

### 9.6 Intégrations (via `packages/integrations` uniquement)

| Service | Règle |
|---|---|
| **OpenStreetMap** | Tuiles servies via un **proxy/cache interne** (pas d'IP utilisateur transmise, respect de la politique d'usage OSM). Aucune donnée sensible dans les couches cartographiques publiées. |
| **Power BI** | Lecture seule, sur **vues dédiées ou réplique**, jamais sur le schéma `citizen`. Données agrégées et anonymisées. Intégration par embed avec jeton à durée courte. |
| **Microsoft 365** | Application Entra ID avec **permissions minimales** (applicatives limitées au strict nécessaire), secret/certificat en coffre-fort, rotation planifiée. |
| **E-mail** | Domaine avec SPF, DKIM, DMARC (`p=reject`). Gabarits fixes, aucune donnée sensible dans le corps (lien vers le portail). |

Egress : l'application ne peut contacter que des hôtes d'une **liste blanche** (protection SSRF). Toute requête sortante vers une URL fournie par l'utilisateur est interdite ou passe par un validateur (schéma https, résolution DNS, blocage des plages privées et métadonnées cloud).

---

## 10. Résilience et performance (pic Gamou)

- **Public** : pages générées en ISR avec revalidation à la demande (`revalidateTag`), TTL CDN long, `stale-while-revalidate`.
- **Page de repli statique** (programme, plan, numéros d'urgence, consignes) hébergée **indépendamment** (bucket statique + CDN), activable par bascule DNS ou règle CDN en moins de 5 minutes.
- Le portail citoyen peut être dégradé (mode file d'attente ou lecture seule) **sans impacter** le site public.
- Pool de connexions (PgBouncer), index validés par `EXPLAIN`, limites de timeout sur toutes les requêtes.
- Objectifs de départ : disponibilité public 99,9 %, RPO ≤ 15 min, RTO ≤ 2 h (à confirmer avec le client).
- Tests de charge (k6) avant chaque période critique : scénario Gamou = 10× le trafic nominal.

---

## 11. Tests de sécurité (exigés dans les critères d'acceptation)

| Type | Contenu | Quand |
|---|---|---|
| **Unitaires** | `authorize()`, `sanitize()`, validation Zod, chiffrement/déchiffrement, chaînage d'audit | Chaque PR |
| **Intégration (Testcontainers)** | RLS : un citoyen A ne lit/écrit **jamais** les données du citoyen B ; `app_public_ro` ne peut rien écrire ; audit non modifiable | Chaque PR |
| **E2E (Playwright)** | Parcours citoyen, workflow de publication à deux niveaux, MFA admin, en-têtes de sécurité présents | Chaque PR |
| **Anti-IDOR** | Pour chaque route avec identifiant : appel avec l'identité d'un autre utilisateur → 404/403 | Chaque nouvelle route |
| **Statique** | ESLint security, Semgrep (OWASP Top 10), `tsc --noEmit` | Chaque PR |
| **Dépendances** | `pnpm audit`, OSV-Scanner, Dependabot/Renovate (PR groupées, revue humaine) | Chaque PR + quotidien |
| **Secrets** | gitleaks | Pre-commit + CI |
| **Images** | Trivy sur les images de conteneur | Chaque build |
| **DAST** | OWASP ZAP baseline sur l'environnement de recette | Hebdomadaire |
| **Charge** | k6 | Avant chaque événement majeur |
| **Pentest** | Test d'intrusion indépendant | Avant mise en production |

---

## 12. CI/CD et environnements

- Environnements : `dev`, `staging` (données synthétiques uniquement), `prod`. **Aucune donnée réelle hors prod.**
- Branche `main` protégée : revue obligatoire, checks verts, commits signés, pas de push direct.
- Pipeline : lint → typecheck → tests → scans (SAST, SCA, secrets, images) → build → signature des images → déploiement staging → DAST → approbation manuelle → prod.
- Migrations Prisma : revues, appliquées par un job dédié avec un rôle de migration distinct (jamais par l'application au démarrage).
- Infrastructure en code (Terraform), revue obligatoire, état chiffré.
- Réseau : base de données et Redis en **réseau privé**, aucune IP publique. Back-office accessible uniquement via VPN ou allow-list.

---

## 13. Plan de réalisation par phases

> Chaque phase se termine par une démo, la mise à jour de `docs/` et la validation des critères d'acceptation.

### Phase 1 — Fondations
**Livrables** : monorepo, configuration TypeScript/ESLint stricts, `packages/config` (validation env), CI avec scans, Docker, `AGENTS.md`, `SECURITY.md`, `threat-model.md` initial.
**Acceptation** : pipeline vert ; build impossible avec une variable manquante ; gitleaks bloque un faux secret de test ; règles de frontières de dépendances actives.

### Phase 2 — Données et identité
**Livrables** : `packages/db` (3 schémas, rôles, RLS, `withActor`), migrations, Keycloak (2 realms) en local via Docker Compose, `packages/auth` (OIDC, sessions, `authorize()`), `packages/audit` (chaînage).
**Acceptation** : tests d'intégration RLS verts (isolation entre citoyens, lecture seule du rôle public) ; audit non modifiable (UPDATE/DELETE échouent) ; MFA obligatoire sur le realm `staff`.

### Phase 3 — Socle de sécurité applicative
**Livrables** : `packages/security` (`secureAction`, CSRF, rate limit, sanitize, en-têtes/CSP avec nonce, chiffrement par champ), `packages/validation`, `packages/storage` (pipeline d'upload complet avec ClamAV).
**Acceptation** : CSP stricte sans `unsafe-inline` ; upload d'un fichier EICAR rejeté ; fichier avec extension falsifiée rejeté ; rate limit testé ; chiffrement avec rotation de clé testé.

### Phase 4 — Site public
**Livrables** : `apps/public` FR/EN (i18n, SEO, accessibilité WCAG 2.1 AA), modules Actualités, Agenda, Patrimoine, Projets, Gamou, Investissement, Cartographie (proxy OSM), ISR + revalidation, page de repli statique.
**Acceptation** : l'application n'a aucun accès en écriture (test) ; Lighthouse ≥ 90 (perf, accessibilité, bonnes pratiques) ; bascule vers la page de repli démontrée.

### Phase 5 — Back-office
**Livrables** : `apps/admin` (domaine séparé), gestion des contenus, workflow `draft → in_review → approved → published`, gestion des rôles, consultation de l'audit, éditeur riche structuré.
**Acceptation** : impossible de valider son propre contenu (service **et** base) ; MFA exigé ; chaque action sensible présente dans l'audit ; tests anti-IDOR verts.

### Phase 6 — Portail citoyen
**Livrables** : `apps/portal`, inscription/connexion, formulaires et dossiers (champs sensibles chiffrés), participation (une réponse par compte), export et suppression des données, consentement versionné.
**Acceptation** : isolation entre citoyens vérifiée par tests ; export et suppression fonctionnels ; aucun log contenant de donnée personnelle en clair (test de redaction).

### Phase 7 — Intégrations
**Livrables** : `packages/integrations` (Power BI en lecture seule sur vues, Microsoft 365 à permissions minimales, e-mail SPF/DKIM/DMARC), egress en liste blanche.
**Acceptation** : test SSRF (URL interne refusée) ; Power BI ne voit que des vues agrégées ; secrets uniquement en coffre-fort.

### Phase 8 — Durcissement et mise en production
**Livrables** : tests de charge k6 (scénario Gamou), test de restauration de sauvegarde, runbooks (incident, défacement, rotation de clés), supervision et alertes, revue de sécurité, **pentest indépendant**.
**Acceptation** : aucune vulnérabilité critique ou haute ouverte ; restauration réussie dans le RTO ; exercice de réponse à incident réalisé ; validation CDP/juridique des traitements.

---

## 14. Definition of Done (toute PR)

- [ ] Entrées validées côté serveur (Zod, `.strict()`)
- [ ] Autorisation vérifiée (rôle + ressource) et testée, y compris le cas « autre utilisateur »
- [ ] Mutation via `secureAction()` et audit émis
- [ ] Aucune donnée personnelle dans les logs
- [ ] Aucun secret, aucune dépendance non justifiée
- [ ] Tests unitaires et d'intégration ajoutés ; tous les scans verts
- [ ] Documentation et `threat-model.md` mis à jour si une surface d'attaque change
- [ ] Accessibilité vérifiée pour toute modification d'interface

---

## 15. Décisions ouvertes (à trancher avec le commanditaire avant la phase indiquée)

| Décision | Avant la phase | Impact |
|---|---|---|
| Hébergeur (cloud public, local, on-premise) et localisation des données | 1 | Services managés disponibles, conformité CDP |
| Périmètre exact des données collectées dans le portail (pièces d'identité ?) | 2 | Niveau de chiffrement, durées de rétention |
| Qui administre la plateforme (interne ou prestataire) | 2 | Modèle de rôles, accès VPN |
| Keycloak auto-hébergé ou Entra ID | 2 | Exploitation, coût, MFA |
| Niveau de vérification d'identité pour la participation | 6 | Intégrité du vote, friction utilisateur |
| Budget SIEM/supervision 24/7 | 8 | Capacité de détection pendant le Gamou |

Tant qu'une décision est ouverte, l'agent applique l'option **la plus restrictive** et le signale dans un ADR (`docs/adr/`).
