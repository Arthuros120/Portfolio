import { addServerTemplate, addTypeTemplate, defineNuxtModule } from '@nuxt/kit'
import { readContent } from './content-guard/guard'

/**
 * Gives the server the content files the e-mails and the letters read (Specs 22 and 26), as `#mail-content`. They are written in the server at
 * build, like the pages: the database of Nuxt Content would have to be unpacked on a disk the container mounts read-only.
 * In development, a change of `content/` shows once the server is started again.
 */
export default defineNuxtModule({
  meta: { name: 'mail-content' },
  /**
   * Adds the virtual file and its type.
   * @param _options None.
   * @param nuxt The build.
   */
  setup(_options, nuxt) {
    addServerTemplate({
      filename: '#mail-content',
      getContents: () => {
        const { profile, contact, social, legal, path, skills, projects, availability, cv } = readContent(nuxt.options.rootDir).content
        return `export default ${JSON.stringify({ profile, contact, social, legal, path, skills, projects, availability, cv: { offered: cv.offered } })}`
      },
    })
    addTypeTemplate({
      filename: 'types/mail-content.d.ts',
      getContents: () => `declare module '#mail-content' {
  const content: import('../../server/utils/mailDocument').MailContent & import('../../server/utils/letterContent').LetterContent
  export default content
}`,
    }, { nuxt: true, nitro: true })
    // The renderer copies every text of the site in the configuration of the server, and starts vue-i18n for each e-mail. The
    // e-mails have texts of their own (server/utils/mailDocument.ts).
    nuxt.hook('nitro:config', (config) => {
      const renderer = config.runtimeConfig?.nuxtEmailRenderer as { i18n?: unknown } | undefined
      delete renderer?.i18n
    })
  },
})
