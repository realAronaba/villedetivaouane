# Plateforme institutionnelle de Tivaouane

Monorepo pnpm/Turborepo destiné au site public de la Ville, au portail citoyen et au back-office des agents. La spécification complète est dans [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) et les règles de contribution dans [`AGENTS.md`](AGENTS.md).

## État du projet

Le dépôt contient les fondations du monorepo et un premier socle du site public bilingue. Les rubriques publiques sont des espaces de publication sans contenu municipal inventé. Les fonctions de publication, les données, l'identité, la cartographie et le déploiement restent à réaliser dans leurs phases respectives.

## Prérequis

- Node.js `22.13.0` ou plus récent dans la branche 22.
- pnpm `11.28.12`.

## Démarrer le site public

1. Installer les dépendances avec `pnpm install --frozen-lockfile`.
2. Copier `apps/public/.env.example` vers `apps/public/.env.local`. Ces valeurs sont des exemples locaux et aucune connexion n'est faite à ces services.
3. Lancer `pnpm dev`, puis ouvrir [http://localhost:3000](http://localhost:3000). Le site redirige vers la version française ; `/en` ouvre la version anglaise.
4. Lancer les vérifications avec `pnpm lint`, `pnpm typecheck`, `pnpm build` et `pnpm audit`.

`apps/public` vérifie les variables `PUBLIC_CONTENT_DATABASE_URL` et `PUBLIC_MEDIA_ORIGIN` au chargement de sa configuration. Une valeur absente ou invalide arrête le démarrage et le build.

Le dépôt n'est pas prêt pour la production. Les variables de production devront venir du gestionnaire de secrets retenu par la Ville, jamais d'un fichier versionné. Les règles de lancement et de sécurité sont décrites dans `AGENTS.md` et `docs/ARCHITECTURE.md`.
