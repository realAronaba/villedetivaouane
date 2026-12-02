# Modèle de menaces initial — STRIDE

**Périmètre :** architecture cible de la plateforme institutionnelle de Tivaouane. Les protections listées sont des exigences de conception ; elles ne sont pas toutes implémentées à ce stade.

| Surface | Menaces STRIDE | Contrôles prévus |
|---|---|---|
| Site public | Usurpation du contenu, altération/désinformation, déni de service, divulgation de données | Publication à deux niveaux, site public en lecture seule, CDN/WAF, cache ISR, page statique de repli, CSP et audit des publications. Le premier socle n'affiche que des textes statiques sans collecte ni appel à un service tiers ; les protections d'hébergement et de publication restent à réaliser. |
| Portail citoyen | Usurpation de compte, IDOR, modification de dossiers, déni de service, fuite de données | OIDC, sessions courtes, MFA citoyenne optionnelle, `secureAction()`, validation Zod, autorisation propriétaire + ressource, RLS, chiffrement par champ, limitation de débit |
| Back-office | Compromission de compte privilégié, publication non autorisée, déni de service, élévation de privilèges, altération de l'audit | Realm staff séparé, MFA obligatoire, moindre privilège, validation par une seconde personne, contrôle de périmètre, audit append-only chaîné |
| Uploads médias | Fichier malveillant, falsification de type, divulgation, surcharge de stockage | Quarantaine privée, taille/type contraints, magic bytes, scan ClamAV, suppression EXIF, URL signée courte |
| Intégrations sortantes | SSRF, fuite de données ou de secrets, usurpation d'un service tiers | Egress en liste blanche, TLS, comptes de service minimaux, Power BI sur vues anonymisées, OSM via proxy/cache |
| Chaîne d'approvisionnement | Dépendance ou image compromise, secret commité, altération du pipeline | Versions exactes et lockfile, revue des dépendances, Gitleaks, audit des packages, scans Semgrep/Trivy, images non-root et signées |
| Données et exploitation | Divulgation, altération ou perte après incident | Schémas et rôles séparés, RLS, chiffrement, sauvegardes chiffrées hors site, restauration testée, alertes et runbooks |

## Hypothèses et questions ouvertes

- Les domaines, l'hébergeur, la région de données et l'équipe qui administre la plateforme restent à choisir.
- Le périmètre de données du portail citoyen n'est pas arrêté. Les pièces d'identité ne doivent pas être collectées par défaut.
- Les risques résiduels liés au fournisseur cloud, au CDN/WAF, à l'IdP et aux postes agents devront être précisés avant la mise en production.

## Réponse

En cas d'incident : protéger les personnes et préserver les preuves, isoler la surface touchée, activer le runbook approprié, révoquer les identifiants compromis, vérifier l'intégrité des contenus et des sauvegardes, puis notifier les responsables concernés. Les runbooks opérationnels seront ajoutés avec la phase de durcissement.
