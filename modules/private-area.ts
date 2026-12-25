import { defineNuxtModule } from '@nuxt/kit'

/** Keeps the private area out of the public pages (Spec 21, “Rendering and headers”). */
export default defineNuxtModule({
  meta: { name: 'private-area' },
  /**
   * Removes what nuxt-auth-utils adds to the public configuration, which every page carries: only its browser part
   * reads it, and the site does not use that part. Nuxt runs the modules of this folder after the installed ones.
   * @param _options The module options (none).
   * @param nuxt The Nuxt instance.
   */
  setup(_options, nuxt) {
    delete (nuxt.options.runtimeConfig.public as Record<string, unknown>).auth
  },
})
