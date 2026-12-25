import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'
import { parse } from 'yaml'
import { CV_FOLDER } from '../shared/cv/files'

/**
 * Packs the CVs printed by `pnpm cv:print` in the server (Spec 23). They are always there for the private area and its
 * e-mails, behind the session; anyone can fetch them at `/cv/` only while `content/cv.yaml` says `offered: true`, so
 * that a withdrawn CV does not stay reachable at its old address (decision 88).
 */
export default defineNuxtModule({
  meta: { name: 'cv-files' },
  /**
   * Adds the folder of the files to the server, when they are printed.
   * @param _options The module options (none).
   * @param nuxt The Nuxt instance.
   */
  setup(_options, nuxt) {
    const root = nuxt.options.rootDir
    const dir = join(root, CV_FOLDER)
    // A production build without them is stopped by the content guard.
    if (!existsSync(dir)) return
    const { offered } = parse(readFileSync(join(root, 'content/cv.yaml'), 'utf8')) as { offered?: boolean }
    nuxt.hook('nitro:config', (config) => {
      config.serverAssets = [...config.serverAssets ?? [], { baseName: 'cv', dir }]
      if (offered === true) config.publicAssets = [...config.publicAssets ?? [], { baseURL: '/cv', dir }]
    })
  },
})
