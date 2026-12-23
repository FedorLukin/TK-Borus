FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-fund --no-audit
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine AS server
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8080

# The small release archive contains dist and uses only this stage and server.
FROM server AS prebuilt
COPY --chown=nginx:nginx dist/ /srv/site/

FROM server AS web
COPY --from=build /app/dist/ /srv/site/
