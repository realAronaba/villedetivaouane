# Images applicatives

`runtime.Dockerfile` est une base minimale non-root pour les services Node.js. Il ne contient pas encore une application : les Dockerfiles de `apps/public`, `apps/portal` et `apps/admin` seront ajoutés avec leurs phases respectives.

Avant un déploiement, verrouiller l'image de base sur son digest, produire une image applicative multi-stage, vérifier que le processus tourne sans privilèges et signer l'image publiée. L'hébergeur et le registre ne sont pas encore choisis.
