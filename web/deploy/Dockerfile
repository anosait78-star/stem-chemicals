# The website and its admin panel. Built by deploy/docker-compose.yml.
FROM node:24.24.0-slim@sha256:b8ef318092bacd1c39b6c63bd42e4b517f26858d5103f88c9f91bd05a5c7745a AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS build
RUN npm install --global pnpm@10.33.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# This image already has the right Node version, so pnpm must not download its own
RUN sed -i '/^useNodeVersion/d' pnpm-workspace.yaml && pnpm install --frozen-lockfile
COPY next.config.ts postcss.config.mjs tsconfig.json ./
COPY public ./public
COPY src ./src

# These end up inside the pages the visitor downloads. They are public, not secrets.
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY
ARG NEXT_PUBLIC_MAP_TILES
ARG NEXT_PUBLIC_MAP_ATTRIBUTION
ARG SITE_INDEXABLE=false
# The other values only let the build start. The real ones are given to the running container.
RUN DATABASE_URL=postgresql://none:none@127.0.0.1:1/none PAYLOAD_SECRET=only-for-the-build \
    SMTP_HOST=none EMAIL_FROM_ADDRESS=none@none.example \
    BUILD_WITHOUT_DATABASE=true BUILD_STANDALONE=true \
    NODE_OPTIONS="--no-deprecation --max-old-space-size=2560" \
    ./node_modules/.bin/next build

FROM base AS run
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=30000 RUN_MIGRATIONS=true NODE_OPTIONS=--no-deprecation
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
COPY --chown=node:node deploy/create-admin.mjs ./create-admin.mjs
# Uploaded files. Both folders are volumes, so a new version keeps them.
RUN mkdir -p media private/documents && chown -R node:node media private
LABEL app=stem-web
USER node
EXPOSE 30000
HEALTHCHECK --interval=15s --timeout=10s --start-period=90s --retries=4 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:30000/sitemap.xml').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
CMD ["node", "server.js"]
