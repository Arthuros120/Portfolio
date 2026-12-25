import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'
import { parse } from 'yaml'
import { ERROR_BANDS, ERROR_CODES } from '../app/utils/errorPages'
import { renderErrorPage, staticStyles } from '../shared/errors/staticPages'

/**
 * The error pages the server sends by itself (Spec 15, decision 48): writes them at build and puts their handler
 * (server/error-pages.ts) before Nuxt's own.
 */
export default defineNuxtModule({
  meta: { name: 'error-pages' },
  /**
   * Registers the handler and the writing of the pages.
   * @param _options The module options (none).
   * @param nuxt The Nuxt instance.
   */
  setup(_options, nuxt) {
    const root = nuxt.options.rootDir
    // Nuxt sets its handler before this hook runs, and Nitro tries the handlers in order.
    nuxt.hook('nitro:config', (config) => {
      config.errorHandler = [join(root, 'server/error-pages.ts'), ...[config.errorHandler ?? []].flat()]
    })
    nuxt.hook('nitro:build:public-assets', nitro => writeErrorPages(root, nitro.options.output.publicDir))
  },
})

/**
 * Writes the static error pages the server sends by itself (Spec 15, issue 41): `errors/<lang>/<code>.html` for 404,
 * 500, 403 and 503 in both languages, self-contained, from the in-app page's drawings, tokens and words.
 * @param root The repository's root.
 * @param publicDir The output folder of the public files.
 */
function writeErrorPages(root: string, publicDir: string) {
  /**
   * Reads a file of the repository.
   * @param path The file's path from the repository's root.
   * @returns Its text.
   */
  const read = (path: string) => readFileSync(join(root, path), 'utf8')
  const styles = staticStyles(read('app/assets/css/main.css'), read('app/assets/css/bands.css'), read('node_modules/tailwindcss/theme.css'))
  const email = parse(read('content/legal.yaml')).publisher.email as string
  for (const lang of ['fr', 'en'] as const) {
    const { error } = JSON.parse(read(`i18n/locales/${lang}.json`))
    for (const code of ERROR_CODES) {
      const words = { code: error.code.replace('{code}', code), title: error[code].title, text: error[code].text.replace('{email}', email), action: error[code].action, home: error.home }
      const file = join(publicDir, 'errors', lang, `${code}.html`)
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, renderErrorPage({ code, lang, words, art: read(`app/assets/svg/bands/${ERROR_BANDS[code]}.svg`), home: lang === 'fr' ? '/' : '/en', styles }))
    }
  }
}
