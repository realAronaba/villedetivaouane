# Phase 1 — Plan des fondations

**Statut :** CI complète et auto-test Gitleaks réussis ; validation applicative différée
**Date :** 1 décembre 2026

## Objectif

Établir le socle du monorepo de la plateforme institutionnelle de Tivaouane, sans démarrer les applications citoyenne ou d'administration avant la validation de leurs fondations.

## Fichiers et livrables

- Copier les spécifications fournies dans `AGENTS.md` et `docs/ARCHITECTURE.md`.
- Ajouter les manifests pnpm/Turborepo, les configurations TypeScript strictes et ESLint avec règles de sécurité et de frontières.
- Ajouter `packages/config` avec validation Zod séparée des variables serveur par application.
- Ajouter `.gitignore`, `.env.example`, `SECURITY.md`, le modèle de menaces STRIDE initial et une documentation de démarrage.
- Préparer une image Docker non-root et un workflow CI de qualité et de scans.

## Risques et décisions

- L'hébergeur, la région des données, l'IdP et les intégrations ne sont pas choisis. Aucun secret ni service réel ne sera configuré.
- TypeScript 6.0 est retenu pour la compatibilité annoncée de l'outillage TypeScript ESLint ; l'adoption de TypeScript 7 sera réévaluée quand la chaîne d'outils le prend officiellement en charge.
- Les applications ne sont pas encore présentes ; les images et workflows restent des fondations à compléter lors des phases applicatives.
- Aucun jeu de tests applicatif permanent n'est ajouté à cette étape. Le workflow inclut un auto-test de détection Gitleaks ; les vérifications d'acceptation sont consignées ci-dessous.

## Vérification prévue

Après mise en place des fichiers, inspecter le diff, la configuration et le workflow. Les critères qui exigent une exécution (installation figée, pipeline, faux secret Gitleaks, violation de frontière) sont marqués selon les preuves obtenues.

## Résultats observés

- `pnpm install --frozen-lockfile --ignore-scripts` : réussi lors de la validation initiale avec pnpm 11.28.12. Après activation des politiques de chaîne d'approvisionnement, la relance locale a échoué sur l'accès à `registry.npmjs.org` (`ECONNREFUSED`) pendant la revalidation des métadonnées du lockfile.
- `pnpm lint`, `pnpm typecheck` et `pnpm build` : réussis localement lors de la validation initiale. La nouvelle tentative locale est bloquée au même accès réseau avant l'exécution des scripts.
- Le run GitHub Actions `46634800655` sur le commit initial `9df68e7` a réussi l'installation figée, lint, typecheck, build, audit (`No known vulnerabilities found`) et Gitleaks (`no leaks found`). Semgrep a signalé quatre règles d'approvisionnement manquantes ; Trivy a été ignoré à la suite de cet échec.
- Le second run `46636117306` a confirmé la configuration Semgrep mais rejeté cinq versions déjà épinglées dans le lockfile car elles avaient moins de sept jours. Des exceptions pnpm limitées à ces versions exactes ont été ajoutées ; les nouvelles versions restent soumises au délai de sept jours.
- Le run `46636758098` sur `bc3ef84` a réussi l'installation figée, lint, typecheck, build, audit, Gitleaks, Semgrep et Trivy.
- Le run final `46638639649` sur `b7840fc` a aussi réussi tous les contrôles, y compris l'auto-test qui confirme que Gitleaks rejette un faux identifiant AWS dans un dépôt temporaire.
- La sonde temporaire d'import interdit entre deux domaines a d'abord révélé un chevauchement des éléments `domain` et `core`. Après correction des patterns ESLint, `boundaries/dependencies` rejette l'import comme attendu ; les fichiers temporaires ont été supprimés.
- Le schéma Zod public rejette les variables requises manquantes. Le build racine réussit toutefois sans elles, car seule la bibliothèque `packages/config` est construite et aucune application n'est encore présente ; ce critère reste à satisfaire au niveau d'une application.
- Docker n'est pas disponible localement ; Trivy a néanmoins passé le scan CI.
- Le faux identifiant AWS de l'auto-test est détecté (`leaks found: 1`) dans un dépôt temporaire hors du workspace ; aucun faux secret n'est ajouté au dépôt du projet.

La Phase 1 n'est donc pas marquée acceptée.
