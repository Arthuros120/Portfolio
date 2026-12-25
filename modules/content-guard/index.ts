import { addTemplate, addTypeTemplate, defineNuxtModule, updateTemplates, useLogger } from '@nuxt/kit'
import { checkReferences, MARKERS } from '../../shared/content/schemas'
import { findDegreeClaims, findMarkers, findMissingFiles, findMissingLetters, readContent } from './guard'
import { findShareImageProblems } from './shareImages'

/**
 * Nuxt Content reads `content/*.yaml` but does not validate data against the collection schemas.
 * This module reads them once more at build to validate them strictly, checks the links between files
 * and runs the placeholder guard (Spec 14): a production build fails on any marker left in rendered
 * content, unless `ALLOW_PLACEHOLDERS=true` (previews only, never the release workflow).
 */
export default defineNuxtModule({
  meta: { name: 'content-guard' },
  /**
   * Validates the content at build and in dev, and adds the output guard to strict builds.
   * @param _options The module options (none).
   * @param nuxt The Nuxt instance.
   */
  setup(_options, nuxt) {
    const logger = useLogger('content')
    const root = nuxt.options.rootDir
    const strict = !nuxt.options.dev && !nuxt.options._prepare && process.env.ALLOW_PLACEHOLDERS !== 'true'
    let markers: string[] = []

    /**
     * Checks the content: schemas, links between files, then placeholders.
     * @param report True to log the placeholders left when they do not block the build.
     * @returns Every problem found; empty when the content may be built.
     */
    function check(report: boolean) {
      const { content, errors } = readContent(root)
      if (errors.length) return errors
      const links = [...checkReferences(content), ...findMissingLetters(content, root), ...findDegreeClaims(content)]
      if (links.length) return links
      markers = findMarkers(content, root)
      if (strict) return [...markers, ...findMissingFiles(root, process.env.PRINT_PAGES === 'true'), ...findShareImageProblems(content.projects.projects, root)].map(marker => `placeholder guard: ${marker}`)
      if (report && markers.length) logger.warn(`${markers.length} placeholders left (blocked in production):\n  ${markers.join('\n  ')}`)
      return []
    }

    nuxt.hook('build:before', async () => {
      if (nuxt.options._prepare) return
      const errors = check(true)
      if (errors.length) {
        if (nuxt.options.dev) logger.error(`Invalid content:\n  ${errors.join('\n  ')}`)
        else throw new Error(`Invalid content:\n  ${errors.join('\n  ')}`)
      }
      await updateTemplates({ filter: template => template.filename === 'content-placeholders.mjs' })
    })

    nuxt.hook('builder:watch', async (_event, path) => {
      if (!path.startsWith('content/') && !path.startsWith('i18n/locales/')) return
      const errors = check(false)
      if (errors.length) logger.error(`Invalid content:\n  ${errors.join('\n  ')}`)
      await updateTemplates({ filter: template => template.filename === 'content-placeholders.mjs' })
    })

    // Dev-only list for the placeholder badge.
    const placeholders = addTemplate({
      filename: 'content-placeholders.mjs',
      getContents: () => `export default ${nuxt.options.dev ? JSON.stringify(markers) : '[]'}`,
    })
    nuxt.options.alias['#content-placeholders'] = placeholders.dst
    addTypeTemplate({
      filename: 'types/content-placeholders.d.ts',
      getContents: () => `declare module '#content-placeholders' {
  const placeholders: string[]
  export default placeholders
}`,
    })

    // Output guard: no marker may reach search engines through derived data (HTML, meta tags, JSON-LD, sitemap).
    if (strict) {
      nuxt.hook('nitro:init', (nitro) => {
        nitro.options.prerender.failOnError = true
        nitro.hooks.hook('prerender:generate', (route) => {
          const body = typeof route.contents === 'string' ? route.contents : ''
          const left = MARKERS.filter(marker => body.includes(marker))
          if (left.length) route.error = Object.assign(new Error(`Placeholder guard: ${left.join(', ')} in the generated ${route.route}`), { statusCode: 500, statusMessage: `placeholder guard: ${left.join(', ')} left in the output` })
        })
      })
    }
  },
})
