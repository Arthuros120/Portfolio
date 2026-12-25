import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

/**
 * Gives the full path of a file of the repository.
 * @param path Its path from the root.
 * @returns The full path.
 */
const file = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// The tests run without Nuxt: only the aliases the tested code imports.
export default defineConfig({
  resolve: {
    alias: {
      '#shared': file('./shared'),
      // What the server build would provide to the routes of the private area (test/server/areaRequests.ts).
      'nuxt/internal/server-runtime-config': file('./test/server/runtimeConfig.ts'),
      '#auth-server': file('./node_modules/nuxt-auth-utils/dist/runtime/server'),
    },
  },
  // Processed by Vitest, so that the alias above reaches them.
  test: { server: { deps: { inline: [/nuxt-auth-utils/, /\/nuxt\/dist\/server/] } } },
})
