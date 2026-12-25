import { join } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'
import { CV_FILES } from '../shared/cv/files'

/**
 * The pages a browser prints the CVs from (Spec 23), in the builds that ask for them only: `PRINT_PAGES=true`, or the
 * build of the tests. Never in what goes live, like the e2e fixtures (README decision 36).
 */
export default defineNuxtModule({
  meta: { name: 'print-pages' },
  /**
   * Adds the page and draws it for each of the eight CVs.
   * @param _options The module options (none).
   * @param nuxt The Nuxt instance.
   */
  setup(_options, nuxt) {
    if (process.env.PRINT_PAGES !== 'true' && process.env.E2E_FIXTURES !== 'true') return
    nuxt.hook('pages:extend', (pages) => {
      pages.push({ name: 'print-cv', path: '/print/cv/:variant', file: join(nuxt.options.rootDir, 'app/pages/print/cv/[variant].vue') })
    })
    nuxt.hook('nitro:config', (config) => {
      config.prerender = { ...config.prerender, routes: [...config.prerender?.routes ?? [], ...CV_FILES.map(file => `/print/cv/${file.id}`)] }
    })
  },
})
