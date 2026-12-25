import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { addServerHandler, defineNuxtModule } from '@nuxt/kit'
import { parse } from 'yaml'
import { cvPath, CV_FILES } from '../shared/cv/files'

/** The fixture pages, `test/fixtures/<Name>Fixture.vue` served at `/e2e/<name>`. */
const FIXTURES = ['modal', 'anchors', 'bubbles', 'projects', 'recommendations', 'posts', 'cv']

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
      // The shared pieces of the private area, in its frame; not prerendered, like the rest of the area.
      pages.push({ name: 'admin-e2e', path: '/admin/e2e', file: join(nuxt.options.rootDir, 'test/fixtures/AdminFixture.vue') })
    })
    // The e-mails of the mockup, rendered on request as the private area does (Spec 22).
    addServerHandler({ route: '/e2e/mails/:name', method: 'get', handler: join(nuxt.options.rootDir, 'test/fixtures/mailPage.get.ts') })
    nuxt.hook('nitro:config', (config) => {
      config.prerender = { ...config.prerender, routes: [...config.prerender?.routes ?? [], ...FIXTURES.map(fixture => `/e2e/${fixture}`)] }
    })
    // Stand-in CVs, so the smoke test can follow the link (Spec 16). In production the content
    // guard requires the real ones.
    nuxt.hook('nitro:build:public-assets', (nitro) => {
      if (!cvOffered(nuxt.options.rootDir)) return
      for (const cv of CV_FILES) {
        const file = join(nitro.options.output.publicDir, cvPath(cv))
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, '%PDF-1.4\n% E2E stand-in, not a CV\n%%EOF\n')
      }
    })
  },
})

/**
 * Whether `content/cv.yaml` offers a CV: while it does not, the e2e build gets no stand-in either, so the tests see
 * the site as production serves it (Spec 16).
 * @param root The repository's root.
 * @returns False when the YAML says `offered: false`.
 */
function cvOffered(root: string): boolean {
  return parse(readFileSync(join(root, 'content/cv.yaml'), 'utf8')).offered !== false
}
