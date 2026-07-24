# ── Stage 1: Dependencies ──────────────────────────────────────────
FROM node:22-alpine AS deps
WORKDIR /app

# Copy only what's needed for `npm ci` (root lock + workspace package.jsons)
COPY package.json package-lock.json ./
COPY apps/web/package.json    apps/web/package.json
COPY packages/*/package.json  packages/

RUN npm ci

# ── Stage 2: Build ────────────────────────────────────────────────
FROM node:22-alpine AS builder
WORKDIR /app

COPY . .
RUN npm ci

# Build the web app (turbo scope = web)
RUN npx turbo run build --filter=web

# ── Stage 3: Production (standalone) ──────────────────────────────
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Standalone output is self-contained — preserve directory structure
# so server.js can resolve its internal paths correctly.
COPY --from=builder /app/apps/web/.next/standalone ./apps/web/.next/standalone/
COPY --from=builder /app/apps/web/.next/static    ./apps/web/.next/static/
COPY --from=builder /app/apps/web/public          ./apps/web/public/

EXPOSE 3000

CMD ["node", "apps/web/.next/standalone/server.js"]
