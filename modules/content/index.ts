import { addTemplate, addTypeTemplate, defineNuxtModule, updateTemplates, useLogger } from '@nuxt/kit'
import { findMarkers, findMissingFiles, findMissingLetters } from './guard'
import { loadContent } from './load'

/**
 * Validates `content/*.yaml` at build time and exposes it as the `#content` module.
 * Placeholder guard (Spec 14): a production build fails on any marker left in rendered content,
 * unless `ALLOW_PLACEHOLDERS=true` (previews only, never the release workflow).
 */
export default defineNuxtModule({
  meta: { name: 'content' },
  setup(_options, nuxt) {
    const logger = useLogger('content')
    const root = nuxt.options.rootDir
    const dir = root + '/content'
    const strict = !nuxt.options.dev && !nuxt.options._prepare && process.env.ALLOW_PLACEHOLDERS !== 'true'

    const check = (report = false) => {
      const content = loadContent(dir)
      const letters = findMissingLetters(content, root)
      if (letters.length) throw new Error(`Missing recommendation letters:\n  ${letters.join('\n  ')}`)
      const markers = findMarkers(content, root)
      if (strict) {
        const blocking = [...markers, ...findMissingFiles(content, root)]
        if (blocking.length) throw new Error(`Placeholder guard: unfinished content cannot ship:\n  ${blocking.join('\n  ')}`)
      }
      else if (report && markers.length && !nuxt.options._prepare) {
        logger.warn(`${markers.length} placeholders left (blocked in production):\n  ${markers.join('\n  ')}`)
      }
      return { content, markers }
    }
    check(true)

    const template = addTemplate({
      filename: 'content.mjs',
      getContents: () => `export default ${JSON.stringify(check().content)}`,
    })
    nuxt.options.alias['#content'] = template.dst

    const placeholders = addTemplate({
      filename: 'content-placeholders.mjs',
      getContents: () => `export default ${nuxt.options.dev ? JSON.stringify(check().markers) : '[]'}`,
    })
    nuxt.options.alias['#content/placeholders'] = placeholders.dst

    addTypeTemplate({
      filename: 'types/content.d.ts',
      getContents: () => `declare module '#content' {
  const content: import('${root}/shared/content/schemas').Content
  export default content
}
declare module '#content/placeholders' {
  const placeholders: string[]
  export default placeholders
}`,
    })

    nuxt.hook('builder:watch', async (_event, path) => {
      if (path.startsWith('content/') || path.startsWith('i18n/locales/')) {
        await updateTemplates({ filter: t => t.filename.startsWith('content') })
      }
    })
  },
})
