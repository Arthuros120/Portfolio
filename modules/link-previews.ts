import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { addServerTemplate, addTypeTemplate, defineNuxtModule, useLogger } from '@nuxt/kit'
import { readContent } from './content-guard/guard'
import { linkPreviews, outOfRange, withSharingTags, type LinkPreview } from '../shared/linkPreviews'

/**
 * Prepares the preview of a link to a project or a step (Spec 29). None of the applications that show a preview runs
 * JavaScript, and the home page is prerendered once: at build, it is written again for each project and each step, with
 * the sharing tags of that view in its head and nothing else changed, so its scripts and their hashes stay valid.
 * server/link-previews.ts answers with them, from the list this module gives the server as `#link-previews`.
 */
export default defineNuxtModule({
  meta: { name: 'link-previews' },
  /**
   * Adds the list to the server, and writes the pages once the home page is prerendered.
   * @param _options The module options (none).
   * @param nuxt The Nuxt instance.
   */
  setup(_options, nuxt) {
    /**
     * Lists the views, from the content of the build.
     * @returns One entry per project, step and language.
     */
    const list = () => linkPreviews(readContent(nuxt.options.rootDir).content, imageWords(nuxt.options.rootDir), nuxt.options.runtimeConfig.public.ogImages === true)
    addServerTemplate({
      filename: '#link-previews',
      getContents: () => `export default ${JSON.stringify(list().map(({ view, file }) => [view.path, file]))}`,
    })
    addTypeTemplate({
      filename: 'types/link-previews.d.ts',
      getContents: () => `declare module '#link-previews' {
  const previews: Array<[address: string, file: string]>
  export default previews
}
// Nitro ships its handler of the public files without a type.
declare module 'nitropack/runtime/internal/static' {
  const handler: import('h3').EventHandler
  export default handler
}`,
    }, { nuxt: true, nitro: true })
    nuxt.hook('nitro:init', (nitro) => {
      // Before Nitro lists and compresses the public files: a variant is served as any prerendered page is.
      nitro.hooks.hook('prerender:done', () => writePreviews(nitro.options.output.publicDir, list()))
    })
  },
})

/**
 * Reads the alternative text of the site's image in each language.
 * @param root The repository's root.
 * @returns The texts.
 */
function imageWords(root: string) {
  const [fr, en] = ['fr', 'en'].map(lang => JSON.parse(readFileSync(join(root, `i18n/locales/${lang}.json`), 'utf8')).seo.imageAlt as string)
  return { fr: fr!, en: en! }
}

/**
 * Writes one page per view, and names those whose texts a results page would cut.
 * @param publicDir The output folder of the public files.
 * @param previews The views.
 */
function writePreviews(publicDir: string, previews: LinkPreview[]) {
  for (const { lang, view, file } of previews) {
    const target = join(publicDir, file)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, withSharingTags(readFileSync(join(publicDir, lang === 'fr' ? 'index.html' : 'en/index.html'), 'utf8'), view))
  }
  const long = previews.filter(({ view }) => outOfRange(view)).map(({ view }) => view.path)
  useLogger('link-previews').info(`${previews.length} pages written; a title or a description outside the advised length (Spec 29): ${long.join(', ') || 'none'}`)
}
