# Phase 1 — Plan des fondations

**Statut :** fondations en place, acceptation non démontrée
**Date :** 30 novembre 2026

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
- Aucun test ne sera ajouté ou exécuté dans cette étape. L'acceptation de la phase ne sera pas déclarée verte sans preuve d'exécution.

## Vérification prévue

Après mise en place des fichiers, inspecter le diff, la configuration et le workflow. Les critères qui exigent une exécution (installation figée, pipeline, faux secret Gitleaks, violation de frontière) seront explicitement marqués non vérifiés si l'environnement ne permet pas de les lancer sans ajouter ou exécuter des tests.

## Résultats observés

- `pnpm install --frozen-lockfile --ignore-scripts` : réussi avec pnpm 11.28.12.
- `pnpm lint`, `pnpm typecheck` et `pnpm build` : réussis localement.
- `pnpm audit` : une exécution précédente n'a signalé aucune vulnérabilité connue ; la relance n'a pas abouti, car l'accès à `registry.npmjs.org` a échoué (`ECONNREFUSED`). Le résultat actuel n'est donc pas revérifié.
- La sonde temporaire d'import interdit entre deux domaines a d'abord révélé un chevauchement des éléments `domain` et `core`. Après correction des patterns ESLint, `boundaries/dependencies` rejette l'import comme attendu ; les fichiers temporaires ont été supprimés.
- Le schéma Zod public rejette les variables requises manquantes. Le build racine réussit toutefois sans elles, car seule la bibliothèque `packages/config` est construite et aucune application n'est encore présente ; ce critère reste à satisfaire au niveau d'une application.
- Workflow CI et scans Gitleaks/Semgrep/Trivy : non exécutés. Le dépôt GitHub cible existe mais est vide ; la création de l'arbre du commit a été refusée par l'intégration avec `403 Resource not accessible by integration`. Docker n'est pas disponible localement.
- Rejet d'un faux secret Gitleaks : non vérifié. Aucun test permanent n'a été ajouté ; la sonde temporaire des frontières a été exécutée.

La Phase 1 n'est donc pas marquée acceptée.
