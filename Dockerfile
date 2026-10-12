# Static build of the site, served by nginx with a single-page fallback.
FROM --platform=linux/amd64 node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Vite bakes these into the JS at build time; the container never reads them at runtime.
ARG VITE_APP_BASE_URL
ARG VITE_APP_STUDIO_BASE_URL
ARG VITE_GA_ID
RUN npm run build

FROM --platform=linux/amd64 nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 82
