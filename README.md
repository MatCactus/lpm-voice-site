# LPM Voice · Site de téléchargement

Site statique et Docker Compose autonome. VPS Manager gère le domaine, le routage et HTTPS. Aucun dépôt voisin, secret de signature, compilateur ou pipeline CI n’est requis.

```sh
docker compose up -d --wait
```

Le conteneur sert le dossier public en lecture seule sur le port HTTP 8080. Le port local de l’hôte est 127.0.0.1:8090, modifiable via SITE_PORT. Le téléchargement de la version portable, de l’installateur et du manifeste signé est disponible immédiatement.

## Routage dans VPS Manager

- voice.lpm-info.fr, chemin / vers ce site sur HTTP 8080 dans le conteneur, ou 127.0.0.1:8090 depuis l’hôte.
- Chemins prioritaires /v2 (WebSocket) et /health vers le [serveur d’annonces](https://github.com/MatCactus/lpm-voice-server) déployé séparément, sans réécriture de chemin. Désactiver le cache de /releases/latest.json et /releases/latest.sig.

Pour vérifier la signature et les deux téléchargements depuis un poste avec Node 22, lancer `node test.mjs` en local ou `SITE_URL=https://voice.lpm-info.fr node test.mjs` après déploiement.

## Mise à jour des fichiers

Le script tools/release.mjs du [client](https://github.com/MatCactus/lpm-voice) écrit les deux exécutables versionnés et les fichiers latest.json et latest.sig dans public/releases. Publier ces quatre fichiers ensemble et redéployer le site. Ne pas reformater le manifeste signé. La clé privée reste sur le poste de publication.