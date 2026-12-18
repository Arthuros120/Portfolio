import { addTemplate, addTypeTemplate, defineNuxtModule, updateTemplates } from '@nuxt/kit'
import { loadContent } from './load'

/** Validates `content/*.yaml` at build time and exposes it as the `#content` module. */
export default defineNuxtModule({
  meta: { name: 'content' },
  setup(_options, nuxt) {
    const dir = nuxt.options.rootDir + '/content'
    loadContent(dir)

    const template = addTemplate({
      filename: 'content.mjs',
      getContents: () => `export default ${JSON.stringify(loadContent(dir))}`,
    })
    nuxt.options.alias['#content'] = template.dst

    addTypeTemplate({
      filename: 'types/content.d.ts',
      getContents: () => `declare module '#content' {
  const content: import('${nuxt.options.rootDir}/shared/content/schemas').Content
  export default content
}`,
    })

    nuxt.hook('builder:watch', async (_event, path) => {
      if (path.startsWith('content/')) await updateTemplates({ filter: t => t.filename === 'content.mjs' })
    })
  },
})
