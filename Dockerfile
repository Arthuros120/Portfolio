# The site's image (issue 47, decision 32): the Nitro node-server output, public pages prerendered at build.
# Build stage: the whole toolchain, thrown away. Run stage: the official Node image, Alpine variant (the smallest the
# Node project maintains), with only .output, as the unprivileged `node` user. Run it with --read-only: the server
# writes nothing but in /tmp (a tmpfs).
ARG NODE_VERSION=26
# Same pnpm as mise.toml; Node no longer ships corepack.
ARG PNPM_VERSION=12.30.1

FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app
ARG PNPM_VERSION
# Optional secret `ca`: an extra root certificate for builds behind a TLS-inspecting proxy. Never stored in a layer.
RUN --mount=type=secret,id=ca,required=false NODE_EXTRA_CA_CERTS=/run/secrets/ca npm install -g pnpm@${PNPM_VERSION}
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml* .npmrc* ./
RUN --mount=type=secret,id=ca,required=false NODE_EXTRA_CA_CERTS=/run/secrets/ca pnpm install --frozen-lockfile
# `.cv/` comes with it: the CVs that the workflow printed before this build (Spec 23). No browser is installed here.
COPY . .
# Preview images (CI) build with ALLOW_PLACEHOLDERS=true; the release workflow builds without it (strict guard).
ARG ALLOW_PLACEHOLDERS=false
ARG UMAMI_WEBSITE_ID=
# Staging previews build with SITE_INDEXABLE=false: pages are prerendered, so noindex must be set at build.
ARG SITE_INDEXABLE=true
RUN ALLOW_PLACEHOLDERS=${ALLOW_PLACEHOLDERS} UMAMI_WEBSITE_ID=${UMAMI_WEBSITE_ID} NUXT_SITE_INDEXABLE=${SITE_INDEXABLE} pnpm build

FROM node:${NODE_VERSION}-alpine
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
WORKDIR /app
COPY --from=build --chown=root:root /app/.output ./.output
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q -O /dev/null http://127.0.0.1:3000/robots.txt || exit 1
CMD ["node", ".output/server/index.mjs"]
