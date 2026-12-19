# The site's image (issue 47, decision 32): the Nitro node-server output, public pages prerendered at build.
# Build stage: the whole toolchain, thrown away. Run stage: the official Node image, Alpine variant (the smallest the
# Node project maintains), with only .output, as the unprivileged `node` user. Run it with --read-only: the server
# writes nothing but in /tmp (a tmpfs).
ARG NODE_VERSION=26

FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml* .npmrc* ./
RUN pnpm install --frozen-lockfile
COPY . .
# Preview images (CI) build with ALLOW_PLACEHOLDERS=true; the release workflow builds without it (strict guard).
ARG ALLOW_PLACEHOLDERS=false
ARG UMAMI_WEBSITE_ID=
RUN ALLOW_PLACEHOLDERS=${ALLOW_PLACEHOLDERS} UMAMI_WEBSITE_ID=${UMAMI_WEBSITE_ID} pnpm build

FROM node:${NODE_VERSION}-alpine
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
WORKDIR /app
COPY --from=build --chown=root:root /app/.output ./.output
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q -O /dev/null http://127.0.0.1:3000/robots.txt || exit 1
CMD ["node", ".output/server/index.mjs"]
