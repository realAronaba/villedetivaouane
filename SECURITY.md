# Sécurité

## Périmètre

La plateforme traitera du contenu institutionnel public et, dans les phases dédiées, des comptes et dossiers citoyens. Les protections sont conçues selon `docs/ARCHITECTURE.md` ; une fondation documentée ne signifie pas qu'un contrôle est déjà déployé en production.

## Signaler une vulnérabilité

Ne publiez pas une vulnérabilité exploitable dans une issue publique. Transmettez-la au responsable de sécurité désigné par la Ville ou par l'équipe d'exploitation, avec une description, les étapes de reproduction et l'impact. Une adresse de contact officielle sera ajoutée lorsque le responsable sera nommé.

## Règles de traitement

- N'incluez pas de secrets, de données citoyennes réelles ni de captures contenant des données personnelles dans un rapport.
- N'exploitez pas une faille au-delà de ce qui est nécessaire pour démontrer son impact.
- Toute donnée utilisée en développement ou en recette doit être synthétique.
- Les secrets de production doivent être injectés depuis un coffre-fort ou un gestionnaire de secrets.

## État actuel

Le dépôt contient un premier site public statique en français et en anglais. Il ne contient pas encore d'application déployée, d'endpoint de signalement dédié, de base de données connectée ni de traitement de données personnelles. Le site n'accepte aucune soumission et ne charge pas de contenu depuis un service tiers. Il ne doit pas être présenté comme prêt pour la production ; les en-têtes de sécurité complets, l'hébergement, la publication de contenu et les tests d'accessibilité instrumentés restent à mettre en place.
