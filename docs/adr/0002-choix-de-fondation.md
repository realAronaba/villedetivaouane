# ADR 0002 — Choix de fondation

**Statut :** accepté pour la phase 1
**Date :** 30 novembre 2026

## Contexte

Le dépôt est vide. La spécification demande un monorepo pnpm/Turborepo, TypeScript strict, Zod pour la configuration, et des contrôles de sécurité.

## Décisions

- Utiliser pnpm workspaces et Turborepo pour isoler les trois applications et les modules partagés.
- Utiliser pnpm `11.28.12`, épingler les versions directes dans `package.json`, versionner `pnpm-lock.yaml` et appliquer un délai de maturité de sept jours aux nouvelles versions de paquets.
- Utiliser TypeScript 6.0.3 pour le démarrage : `typescript-eslint` annonce officiellement une compatibilité TypeScript `<6.1.0`. L'outillage sera réévalué avant l'adoption de TypeScript 7.
- Valider séparément les variables `public`, `citizen` et `admin` avec des schémas Zod stricts. Les applications devront appeler leur parseur au démarrage.
- Garder l'hébergement, la région des données et l'IdP ouverts. Aucun service ni secret de production n'est configuré.

## Conséquences

- Les fondations ne constituent pas une application utilisable par les habitants. Le site public viendra à la phase 4 après les phases de données et de sécurité.
- Une base ou un fournisseur d'identité local synthétique sera défini dans la phase 2.
- Les images de production devront être construites par application, verrouillées par digest et signées avant déploiement.
