import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { addTemplate, defineNuxtModule } from '@nuxt/kit'
import { parse } from 'yaml'
import { CV_DATA_FOLDER, CV_FOLDER, type CvManifest } from '../shared/cv/files'

/**
 * Packs the CVs printed by `pnpm cv:print` in the server (Spec 23). They are always there for the private area and its
 * e-mails, behind the session; anyone can fetch them at `/cv/` only while `content/cv.yaml` says `offered: true`, so
 * that a withdrawn CV does not stay reachable at its old address (decision 88). `#cv-manifest` gives the public pages
 * the weight and the date of the files, and nothing while they are withdrawn.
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
    // A production build without them is stopped by the content guard. The build of the tests never takes them, so that
    // it is the same on a computer where they were printed.
    const printed = existsSync(dir) && process.env.E2E_FIXTURES !== 'true'
    const { offered } = parse(readFileSync(join(root, 'content/cv.yaml'), 'utf8')) as { offered?: boolean }
    const manifest = printed && offered === true ? JSON.parse(readFileSync(join(root, CV_DATA_FOLDER, 'cv-manifest.json'), 'utf8')) as CvManifest : null
    const template = addTemplate({ filename: 'cv-manifest.ts', write: true, getContents: () => `import type { CvManifest } from '#shared/cv/files'\n\nexport const manifest: CvManifest | null = ${JSON.stringify(manifest)}\n` })
    nuxt.options.alias['#cv-manifest'] = template.dst
    if (!printed) return
    nuxt.hook('nitro:config', (config) => {
      config.serverAssets = [...config.serverAssets ?? [], { baseName: 'cv', dir }, { baseName: 'cv-data', dir: join(root, CV_DATA_FOLDER) }]
      if (offered === true) config.publicAssets = [...config.publicAssets ?? [], { baseURL: '/cv', dir }]
    })
  },
})
