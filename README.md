# LPM Voice · Site de téléchargement

Site statique et Docker Compose autonome. VPS Manager gère le domaine, le routage et HTTPS. Aucun dépôt voisin, secret de signature, compilateur ou pipeline CI n’est requis.

```sh
docker compose up -d --wait
```

Le conteneur sert le dossier public en lecture seule sur le port HTTP 8080. Aucun port hôte n’est réservé en production. Plusieurs instances peuvent coexister pendant une bascule progressive. Le téléchargement de la version portable, de l’installateur et du manifeste signé est disponible immédiatement.

## Routage dans VPS Manager

- voice.lpm-info.fr, chemin / vers ce site sur HTTP 8080 dans le conteneur.
- Chemins prioritaires /v2 (WebSocket) et /health vers le [serveur d’annonces](https://github.com/MatCactus/lpm-voice-server) déployé séparément, sans réécriture de chemin. Désactiver le cache de /releases/latest.json et /releases/latest.sig.

## Test sur le poste de développement

Utiliser le fichier supplémentaire uniquement pour rendre le site accessible sur 127.0.0.1:8090. SITE_PORT est facultatif et sert exclusivement à ce test. Dans VPS Manager, utiliser compose.yaml seul.

```sh
docker compose -f compose.yaml -f compose.local.yaml up -d --wait
```

Pour vérifier la signature et les deux téléchargements depuis un poste avec Node 22, lancer `node test.mjs` en local ou `SITE_URL=https://voice.lpm-info.fr node test.mjs` après déploiement.

## Mise à jour des fichiers

Le script tools/release.mjs du [client](https://github.com/MatCactus/lpm-voice) écrit les deux exécutables versionnés et les fichiers latest.json et latest.sig dans public/releases. Publier ces quatre fichiers ensemble et redéployer le site. Ne pas reformater le manifeste signé. La clé privée reste sur le poste de publication.