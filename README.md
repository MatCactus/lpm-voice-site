# LPM Voice · Site de téléchargement

## Installation dans LPM Core

Utiliser compose.yaml seul. La route voice.lpm-info.fr cible le service site sur HTTP 8080 en mode Tunnel. Le service interne release-sync ne reçoit aucune route. Le serveur ws-voice.lpm-info.fr reste indépendant.

1. Créer un jeton GitHub fine-grained limité au dépôt privé MatCactus/lpm-voice. Sélectionner uniquement Contents en lecture et les métadonnées imposées par GitHub.
2. Enregistrer sa valeur dans la variable secrète RELEASES_TOKEN de cette stack. Garder la clé de signature et les identifiants en écriture sur le poste de publication.
3. Déployer la stack et désactiver la mise en cache de /releases/latest.json et /releases/latest.sig dans le proxy.
4. Vérifier les logs de release-sync. Une erreur HTTP 401 ou 404 peut indiquer un jeton expiré ou sans accès. Renouveler la variable à expiration puis recréer le service.

## Distribution automatique

Toutes les 60 secondes, release-sync consulte la dernière Release stable du dépôt de l’application. Le tag vX.Y.Z doit correspondre au manifeste signé. Seuls latest.json, latest.sig et les deux exécutables nommés dans le manifeste sont distribués. Le service vérifie la signature avec update.pub et les empreintes SHA-256, puis bascule le lien current du volume releases. Le serveur HTTP monte le volume en lecture seule. Les exécutables versionnés restent disponibles pour les téléchargements en cours.

Sans jeton ou en cas de panne, le site garde les fichiers précédemment synchronisés. Les fichiers inclus dans public/releases servent de secours au premier lancement. Préserver le volume releases. Les futures versions sont publiées depuis le dépôt client via tools/publish.mjs. Aucune GitHub Action ni modification de ce dépôt pour les mises à jour du client.

## Test local

```sh
docker compose -f compose.yaml -f compose.local.yaml up -d --wait
node test.mjs
```

SITE_PORT configure uniquement le port local, par défaut 8090. Avec Node 22, définir SITE_URL=https://voice.lpm-info.fr pour vérifier la signature et les deux téléchargements publics.
