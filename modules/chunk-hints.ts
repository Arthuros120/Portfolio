import { defineNuxtModule } from '@nuxt/kit'

/**
 * Keeps the scene's worker out of the page's preloads: only the worker loads it, after the first paint, and a module
 * preload would fetch and compile it on the main thread before the LCP (Specs 04, 18). No chunk is prefetched: the
 * parts hydrated at idle fetch their own chunk then, and the details, the dialogs and the drawings load with their first
 * opening. A prefetch hint costs a head node and, for a chunk used later, a second request (EcoIndex, issue 146; Spec 18).
 */
export default defineNuxtModule({
  meta: { name: 'chunk-hints' },
  /**
   * Changes the hints of the client build's manifest.
   * @param _options The module options (none).
   * @param nuxt The Nuxt instance.
   */
  setup(_options, nuxt) {
    nuxt.hook('build:manifest', (manifest) => {
      for (const chunk of Object.values(manifest)) {
        if (chunk.file.includes('worker-')) chunk.preload = false
        chunk.prefetch = false
      }
    })
  },
})
