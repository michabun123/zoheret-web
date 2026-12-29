FROM node:20-alpine AS build
WORKDIR /web
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# Runs as a non-root user on port 8080
FROM nginxinc/nginx-unprivileged:1.28-alpine
ENV API_UPSTREAM=http://host.docker.internal:8090
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --chmod=755 nginx/gate.sh /docker-entrypoint.d/05-gate.sh
COPY nginx/enter.html /usr/share/nginx/enter.html
COPY --from=build /web/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
