import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'

/** The fixture pages, `test/fixtures/<Name>Fixture.vue` served at `/e2e/<name>`. */
const FIXTURES = ['modal', 'anchors', 'bubbles', 'projects', 'recommendations', 'posts']

/** Test pages and files for the e2e suite, built only when `E2E_FIXTURES=true` (CI preview build), never in production. */
export default defineNuxtModule({
  meta: { name: 'e2e-fixtures' },
  /**
   * Adds the fixture pages, prerenders them and writes the stand-in CV.
   * @param _options The module options (none).
   * @param nuxt The Nuxt instance.
   */
  setup(_options, nuxt) {
    if (process.env.E2E_FIXTURES !== 'true') return
    nuxt.hook('pages:extend', (pages) => {
      for (const fixture of FIXTURES) {
        const file = `${fixture[0]!.toUpperCase()}${fixture.slice(1)}Fixture.vue`
        pages.push({ name: `e2e-${fixture}`, path: `/e2e/${fixture}`, file: join(nuxt.options.rootDir, 'test/fixtures', file) })
      }
    })
    nuxt.hook('nitro:config', (config) => {
      config.prerender = { ...config.prerender, routes: [...config.prerender?.routes ?? [], ...FIXTURES.map(fixture => `/e2e/${fixture}`)] }
    })
    // Stand-in CVs where `cv.yaml` points, so the smoke test can follow the link (Spec 16). In production the content
    // guard requires Arthur's real files.
    nuxt.hook('nitro:build:public-assets', (nitro) => {
      for (const locale of ['fr', 'en']) {
        const file = join(nitro.options.output.publicDir, 'cv', `arthur-hamelin-cv-${locale}.pdf`)
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, '%PDF-1.4\n% E2E stand-in, not a CV\n%%EOF\n')
      }
    })
  },
})
