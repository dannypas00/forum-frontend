# syntax=docker/dockerfile:1

# ---- Build stage ----
FROM node:24-alpine AS build
WORKDIR /app

RUN npm install -g pnpm@11

# Install dependencies first so this layer is cached until the lockfile changes.
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

# Vite inlines VITE_* variables at build time, so the backend is chosen per image
# (e.g. --build-arg VITE_BACKEND_TYPE=Spring). Empty = log-only connector.
# Build args are visible to RUN as env vars; an empty value is unset so the app
# sees it as truly undefined, same as a local build without the variable.
ARG VITE_BACKEND_TYPE=""
RUN if [ -z "$VITE_BACKEND_TYPE" ]; then unset VITE_BACKEND_TYPE; fi \
    && pnpm build

# ---- Runtime stage ----
FROM nginx:stable-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
