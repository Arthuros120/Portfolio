import { globSync, readFileSync } from 'node:fs'
import { basename, extname, join } from 'node:path'
import { parse } from 'yaml'
import { RESOURCE_GROUPS, type Resource, type ResourceFile, type ResourceGroup, type ResourceList, type ResourcePreview, type ResourceVariant } from '../../shared/admin/resources'
import { zip } from './zip'

/** One entry of assets/brand/resources.yaml. */
type Entry = Pick<Resource, 'key' | 'title' | 'size' | 'note' | 'isWide'> & { alt?: string }

/** A file found in the repository. */
interface Found { name: string, path: string }

/** What a build packs in the server: the list, and the files it names, by the identifier of each. */
export interface PackedResources {
  list: ResourceList
  /** `name` is the one the file is saved under, `content` its bytes. */
  files: Map<string, { name: string, content: Buffer }>
}

/** The formats the download route has a content type for. */
const FORMATS = ['png', 'svg', 'pdf', 'html', 'txt']
const THEMES = { clair: 'light', sombre: 'dark' } as const
/** `<language>-<theme>-avec-adresse`, each part when the resource has it. */
const VARIANT = /^(?:-(fr|en))?(?:-(clair|sombre))?(-avec-adresse)?$/
/** The two sides of the business card: its files hold both, and each side alone is only in the archive. */
const CARD_SIDES = ['carte-recto', 'carte-verso']

/**
 * Reads the variant in the name of a file.
 * @param rest What follows the key of the resource, without the extension.
 * @returns The variant; null when the file belongs to another resource, whose key starts the same way.
 */
function readVariant(rest: string): ResourceVariant | null {
  const parts = VARIANT.exec(rest)
  if (!parts) return null
  const [, language, theme, address] = parts
  return { language: (language ?? null) as ResourceVariant['language'], theme: theme ? THEMES[theme as keyof typeof THEMES] : null, hasAddress: Boolean(address) }
}

/**
 * Reads the size of a WebP picture written by Chromium.
 * @param picture The picture.
 * @returns Its width and its height.
 */
function sizeOf(picture: Buffer): { width: number, height: number } {
  const kind = picture.toString('latin1', 12, 16)
  if (kind === 'VP8X') return { width: picture.readUIntLE(24, 3) + 1, height: picture.readUIntLE(27, 3) + 1 }
  if (kind === 'VP8 ') return { width: picture.readUInt16LE(26) & 0x3FFF, height: picture.readUInt16LE(28) & 0x3FFF }
  throw new Error('resources: a small picture is not in a form this module reads')
}

/**
 * Finds the files of the repository, under the name each is saved as. The drawings of the site have the same name in
 * both themes, in two folders: the theme goes in the name.
 * @param root The repository's root.
 * @returns The files of the kit, those of the drawings, and the small pictures.
 */
function findFiles(root: string) {
  /**
   * Finds the files that match a pattern, sorted, so that two builds write the same list.
   * @param pattern The pattern, from the root.
   * @param nameOf Gives the name a file is saved under, from its path.
   * @returns The files.
   */
  const find = (pattern: string, nameOf: (path: string) => string): Found[] => globSync(pattern, { cwd: root }).sort().map(path => ({ name: nameOf(path), path: join(root, path) }))
  return {
    kit: find('assets/brand/kit/{png,svg,pdf,texte}/**/*.*', path => basename(path)),
    // The drawing first, then its picture: the order of the buttons.
    drawings: ['svg', 'png'].flatMap(format => find(`assets/illustrations/${format}/{clair,sombre}/*.*`, path => `${basename(path, extname(path))}-${path.split(/[\\/]/).at(-2)}${extname(path)}`)),
    previews: find('assets/brand/kit/apercus/*.webp', path => basename(path)),
  }
}

/**
 * Makes the list of the screen "Ressources" and gathers its files (Spec 30). It fails on a file without an entry in
 * resources.yaml, which would never show.
 * @param root The repository's root.
 * @returns The list and the files.
 */
export function packResources(root: string): PackedResources {
  const entries = parse(readFileSync(join(root, 'assets/brand/resources.yaml'), 'utf8')) as Record<ResourceGroup, Entry[]>
  const found = findFiles(root)
  const files: PackedResources['files'] = new Map()
  const used = new Set<string>()

  /**
   * Takes the files of one resource.
   * @param from Where to look.
   * @param key The key of the resource.
   * @returns Each file with its variant, its content and its identifier.
   */
  function take(from: Found[], key: string) {
    return from.flatMap(({ name, path }) => {
      const variant = name.startsWith(key) ? readVariant(basename(name, extname(name)).slice(key.length)) : null
      if (!variant) return []
      const content = readFileSync(path)
      const id = name.replace('.', '-')
      files.set(id, { name, content })
      used.add(name)
      return [{ ...variant, id, name, content }]
    })
  }

  const resources = RESOURCE_GROUPS.flatMap(group => entries[group].map(({ alt, ...entry }): Resource => {
    const from = group === 'kit' || group === 'card' ? found.kit : found.drawings
    const taken = take(from, entry.key)
    const pictures = (group === 'card' ? CARD_SIDES : [entry.key]).flatMap(key => take(found.previews, key))
    return {
      ...entry,
      group,
      alt: alt ?? entry.title,
      files: taken.map(({ content, name, ...file }): ResourceFile => ({ ...file, name, format: extname(name).slice(1) as ResourceFile['format'], bytes: content.length })),
      previews: pictures.map(({ content, name: _name, ...picture }): ResourcePreview => ({ ...picture, ...sizeOf(content) })),
    }
  }))

  const forgotten = [...found.kit, ...found.drawings].filter(({ name }) => !used.has(name) && !CARD_SIDES.includes(basename(name, extname(name))))
  if (forgotten.length) throw new Error(`resources: no entry in assets/brand/resources.yaml for ${forgotten.map(({ name }) => name).join(', ')}`)

  const unknown = [...files.values()].filter(({ name }) => !FORMATS.includes(extname(name).slice(1)) && !name.endsWith('.webp'))
  if (unknown.length) throw new Error(`resources: a format the download route does not know: ${unknown.map(({ name }) => name).join(', ')}`)

  const name = 'kit-de-marque-arthur-hamelin.zip'
  const content = zip(found.kit.map(({ path }) => ({ path: path.replaceAll('\\', '/').split('assets/brand/kit/')[1]!, content: readFileSync(path) })))
  files.set('kit-zip', { name, content })
  return { list: { resources, archive: { id: 'kit-zip', format: 'zip', name, bytes: content.length, language: null, theme: null, hasAddress: false } }, files }
}
