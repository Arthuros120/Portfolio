import { existsSync, globSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { addTemplate, defineNuxtModule } from '@nuxt/kit'

/** Where the area names its icons. */
const AREA_FILES = ['app/pages/admin.vue', 'app/pages/admin/**/*.vue', 'app/components/admin/**/*.vue', 'app/utils/adminMenu.ts']

/** The fixtures of the browser tests, which name icons too. */
const FIXTURE_FILES = process.env.E2E_FIXTURES === 'true' ? ['test/fixtures/Admin*.vue'] : []

/**
 * How it names them: `<AdminIcon name="key">`, `icon="key"`, `:icon="isOpen ? 'x' : 'menu'"`, the same on
 * `<AdminIcon :name>`, or `icon: 'key'`.
 */
const ICON_ATTRIBUTE = /(?:<AdminIcon\s+name=|[\s-]icon=)("[^"]*")|(?:<AdminIcon\s+:name|:icon)="([^"]*)"|\bicon: ('[^']*')/g

/**
 * Writes the Lucide drawings the area uses in a file of its own. Nuxt Icon would put them in the bundle of the first
 * load, which every public page downloads. In development, a new icon shows once the server is started again.
 * @param root The repository's root.
 * @returns The file's content.
 */
function areaIcons(root: string): string {
  const { icons, aliases } = createRequire(join(root, 'package.json'))('@iconify-json/lucide/icons.json') as { icons: Record<string, { body: string }>, aliases: Record<string, { parent: string }> }
  const names = globSync([...AREA_FILES, ...FIXTURE_FILES], { cwd: root })
    .flatMap(file => [...readFileSync(join(root, file), 'utf8').matchAll(ICON_ATTRIBUTE)])
    .flatMap(([, name, expression, value]) => [...(name ?? expression ?? value ?? '').matchAll(/["']([a-z\d-]+)["']/g)].map(([, icon]) => icon!))
  const drawings = [...new Set(names)].sort().map((name) => {
    // The mockup's own drawing first: Lucide redraws some of its icons between two versions.
    const own = join(root, 'app/assets/svg/admin/icons', `${name}.svg`)
    if (existsSync(own)) return [name, readFileSync(own, 'utf8').replace(/<\/?svg[^>]*>/g, '').trim()]
    const drawing = icons[aliases[name]?.parent ?? name]
    if (!drawing) throw new Error(`the private area names an icon Lucide does not have: ${name}`)
    return [name, drawing.body]
  })
  return `export const adminIcons: Record<string, string> = ${JSON.stringify(Object.fromEntries(drawings), null, 2)}\n`
}

/** Keeps the private area out of the public pages (Spec 21, “Rendering and headers”), and registers its error answers. */
export default defineNuxtModule({
  meta: { name: 'private-area' },
  /**
   * Removes what nuxt-auth-utils adds to the public configuration, which every page carries: only its browser part
   * reads it, and the site does not use that part. Nuxt runs the modules of this folder after the installed ones.
   * @param _options The module options (none).
   * @param nuxt The Nuxt instance.
   */
  setup(_options, nuxt) {
    // Read here and not in the template: Nuxt only warns when a template fails.
    const icons = areaIcons(nuxt.options.rootDir)
    addTemplate({ filename: 'admin-icons.ts', getContents: () => icons, write: true })
    nuxt.hook('nitro:config', (config) => {
      config.errorHandler = [join(nuxt.options.rootDir, 'server/area-errors.ts'), ...[config.errorHandler ?? []].flat()]
    })
    delete (nuxt.options.runtimeConfig.public as Record<string, unknown>).auth
  },
})
