import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { addServerTemplate, addTypeTemplate, defineNuxtModule } from '@nuxt/kit'
import { packResources } from './list'

/**
 * Packs the files of the screen "Ressources" with the server (Spec 30): never in the public files, and as files beside
 * its code rather than in it, where Nitro would write some twenty megabytes as text. `#resources` gives the server the
 * list, the name of each file, and where they are.
 */
export default defineNuxtModule({
  meta: { name: 'resources' },
  /**
   * Gathers the files, then copies them beside the server once it is built.
   * @param _options The module options (none).
   * @param nuxt The Nuxt instance.
   */
  setup(_options, nuxt) {
    // `nuxt prepare` only wants the types.
    addTypes()
    if (nuxt.options._prepare) return
    const { list, files } = packResources(nuxt.options.rootDir)
    const folder = join(nuxt.options.buildDir, 'resources')
    nuxt.hook('build:before', () => {
      rmSync(folder, { recursive: true, force: true })
      mkdirSync(folder, { recursive: true })
      for (const { name, content } of files.values()) writeFileSync(join(folder, name), content)
    })
    addServerTemplate({
      filename: '#resources',
      getContents: () => `export const list = ${JSON.stringify(list)}
export const files = new Map(${JSON.stringify([...files].map(([id, { name }]) => [id, name]))})
// Nitro keeps the address of its main file there: the bundle is cut in files of several folders.
export const folder = ${nuxt.options.dev ? JSON.stringify(`file://${folder}/`) : 'new URL(\'./resources/\', globalThis._importMeta_.url).href'}`,
    })
    nuxt.hook('nitro:init', (nitro) => {
      nitro.hooks.hook('compiled', () => {
        if (!nuxt.options.dev) cpSync(folder, join(nitro.options.output.serverDir, 'resources'), { recursive: true })
      })
    })
  },
})

/** Describes `#resources` for the server and the tests. */
function addTypes() {
  addTypeTemplate({
    filename: 'types/resources.d.ts',
    getContents: () => `declare module '#resources' {
  export const list: import('../../shared/admin/resources').ResourceList
  export const files: Map<string, string>
  /** The address of the folder of the files, with its last slash. */
  export const folder: string
}`,
  }, { nuxt: true, nitro: true })
}
