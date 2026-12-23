# Publica o jogo como site (Coolify: Build Pack "Dockerfile", Base Directory /prototypes/brumas-3d, porta 80).
FROM nginx:1.28-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
WORKDIR /usr/share/nginx/html
RUN rm -rf ./*
# Só o que o jogo carrega: brief.md, blender/ e evidence/ ficam de fora.
COPY index.html ./
COPY *.js *.css ./
COPY assets/*.js assets/*.css ./assets/
COPY cases/ ./cases/
COPY vendor/ ./vendor/
# Comprime uma vez no build; o nginx entrega o .gz pronto (cenario.js cai de 19 MB para 12 MB).
RUN find . -type f \( -name '*.js' -o -name '*.css' -o -name '*.html' \) -exec gzip -9 -k {} +
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
