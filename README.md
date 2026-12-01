# Plateforme institutionnelle de Tivaouane

Monorepo pnpm/Turborepo destiné au site public de la Ville, au portail citoyen et au back-office des agents. La spécification complète est dans [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) et les règles de contribution dans [`AGENTS.md`](AGENTS.md).

## État du projet

Le dépôt démarre par la Phase 1 : fondations du monorepo, validation des variables d'environnement, règles TypeScript/ESLint et premiers contrôles de sécurité. Les contrôles statiques locaux passent, mais l'acceptation de la phase reste à démontrer avec la CI et les scans de secrets/conteneurs. Les applications web et les parcours métier ne sont pas encore présentes.

## Prérequis

- Node.js `22.13.0` ou plus récent dans la branche 22.
- pnpm `11.28.12`.

## Démarrage des fondations

1. Installer les dépendances avec `pnpm install --frozen-lockfile`.
2. Copier `.env.example` vers un fichier `.env` local et fournir des valeurs synthétiques de développement pour l'application en cours.
3. Lancer les vérifications statiques avec `pnpm lint`, `pnpm typecheck` et `pnpm audit`.
4. Avec `pre-commit` installé dans l'environnement de développement, activer le scan des secrets avant commit avec `pre-commit install` (Docker doit être disponible).

Les applications ne sont pas encore présentes, donc `pnpm dev` n'ouvre pas encore de site. Les variables de production doivent venir d'un gestionnaire de secrets, jamais d'un fichier versionné.
