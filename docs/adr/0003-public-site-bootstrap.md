# ADR 0003 — Premier socle du site public

**Statut :** retenu pour le démarrage de l'application

**Date :** 1 décembre 2026

## Contexte

La demande est de créer l'application de la Ville de Tivaouane. Le plan d'architecture place le site public complet en phase 4, après les fondations de données et de sécurité. La phase 1 demande toutefois de prouver qu'un build échoue si une variable obligatoire manque. Aucun site ne permettait encore d'exécuter cette validation.

## Décision

- Créer `apps/public` avec Next.js App Router et deux routes statiques, `/fr` et `/en`, plus une redirection de `/` vers le français.
- Utiliser les dépendances nécessaires à Next.js/React et leurs types ; aucun kit d'interface, paquet d'icônes ou SDK tiers n'est ajouté.
- Fournir les définitions Node exigées par la vérification TypeScript de Next. Les définitions Node 22 déclaraient une dépendance que `trustPolicy: no-downgrade` du dépôt bloque ; une version compatible TypeScript acceptée par le lockfile est retenue. Le code de l'application n'utilise aucune API propre à Node 26.
- Livrer une page institutionnelle responsive, accessible au clavier, rendue sans appels à des services externes.
- N'afficher aucune actualité, date, coordonnée, statistique ou annonce inventée. Les espaces de contenu indiquent clairement que les publications validées par la commune seront ajoutées ultérieurement.
- Valider `PUBLIC_CONTENT_DATABASE_URL` et `PUBLIC_MEDIA_ORIGIN` lors du chargement de la configuration Next. Ces valeurs servent au contrôle de configuration uniquement à ce stade : aucun client de base ni intégration média n'est ajouté.
- Dans la CI, vérifier que le build échoue lorsque ces variables sont absentes, puis fournir des URL locales synthétiques au build complet. Aucune connexion à une base ou à un service média n'est effectuée.
- Garder les fonctionnalités métier complètes, l'authentification, la publication, la cartographie, l'hébergement et les paramètres de production pour les phases prévues et les décisions du commanditaire.

## Conséquences

- Ce socle rend le site navigable en français et en anglais et permet de démontrer l'échec du build sans configuration.
- Il ne constitue pas la livraison complète de la phase 4 et n'est pas prêt pour une mise en production.
- Aucun domaine canonique, fournisseur, secret, donnée personnelle ou service réel n'est choisi.
- Les deux valeurs du job de build sont réservées au contrôle de configuration et restent en boucle locale ; elles ne contiennent aucun identifiant.
