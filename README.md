# LPM Voice · Site et déploiement

Le site sert les binaires Windows et les mises à jour signées. Caddy route /v2 et /health vers le serveur d’annonces. Le Compose de ce dépôt lance les deux services.

## Test local

```sh
git clone https://github.com/MatCactus/lpm-voice-server.git
git clone https://github.com/MatCactus/lpm-voice-site.git
cd lpm-voice-site
docker compose up -d --build --wait
node test.mjs
```

Ouvrir http://127.0.0.1:8090. Node 22 est nécessaire uniquement pour les tests. Si la casse des dossiers locaux diffère, renseigner SERVER_DIR dans .env.

## VPS avec HTTPS intégré

Faire pointer voice.lpm-info.fr vers le VPS, ouvrir TCP 80 et 443 puis, depuis le dossier du site :

```sh
cp .env.example .env
docker compose up -d --build --wait
curl -fsS https://voice.lpm-info.fr/health
SITE_URL=https://voice.lpm-info.fr node test.mjs
```

Avec un reverse proxy existant, conserver les valeurs locales par défaut, rediriger le domaine en HTTPS vers 127.0.0.1:8090 et transférer les mises à niveau WebSocket. La limitation de débit doit tenir compte de l’adresse du proxy dans cette configuration. Ne pas lancer deux services sur les mêmes ports.

## Actualiser

```sh
git -C ../lpm-voice-server pull --ff-only
git pull --ff-only
docker compose up -d --build --wait
```

Les binaires versionnés et latest.json / latest.sig sont produits depuis [l’application](https://github.com/MatCactus/lpm-voice) sur le poste de signature. Ne pas reformater le manifeste signé. Le dossier public est monté en lecture seule. La clé publique update.pub permet à test.mjs de contrôler les téléchargements. Aucune clé privée n’est nécessaire sur le VPS.
