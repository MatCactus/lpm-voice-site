FROM node:22-alpine AS sync
COPY sync.mjs update.pub /app/
COPY public/releases/ /seed/

FROM nginxinc/nginx-unprivileged:stable-alpine AS site
COPY public/ /usr/share/nginx/html/
COPY site.conf /etc/nginx/conf.d/default.conf
