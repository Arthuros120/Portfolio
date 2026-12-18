import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// Unit tests run without Nuxt: only the aliases the tested code imports.
export default defineConfig({
  resolve: {
    alias: { '#shared': fileURLToPath(new URL('./shared', import.meta.url)) },
  },
})
