import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Content } from '../../shared/content/schemas'
import { detailView, OG_IMAGE, projectImage } from '../../shared/seo'

/** The largest file allowed: WhatsApp ignores an image over twice that (Spec 29). */
const MOST_BYTES = 300 * 1024

/** What the start of a PNG says of it. */
interface Picture { width: number, height: number, title?: string }

/**
 * Reads the size of a PNG and the title that assets/brand/render.cjs wrote in it, right after the header.
 * @param png The file.
 * @returns What it says, or null when it is not a PNG.
 */
export function readPicture(png: Buffer): Picture | null {
  if (png.subarray(0, 8).toString('latin1') !== '\x89PNG\r\n\x1a\n' || png.length < 41) return null
  const size = { width: png.readUInt32BE(16), height: png.readUInt32BE(20) }
  // The signature is 8 bytes long and the header chunk 25: the next one starts at 33, with its length then its name.
  const mark = 'iTXtTitle\0\0\0\0\0'
  if (png.subarray(37, 37 + mark.length).toString('latin1') !== mark) return size
  return { ...size, title: png.subarray(37 + mark.length, 41 + png.readUInt32BE(33)).toString('utf8') }
}

/**
 * Checks the sharing images (Spec 29): those of the site, and one per project and per language, drawn from the title and
 * the kind the project has today. A production build stops on any problem, and so do the unit tests.
 * @param projects The projects of the content.
 * @param rootDir The project root, where `public/` is.
 * @returns One message per missing, outdated, oversized or misshapen image.
 */
export function findShareImageProblems(projects: Content['projects']['projects'], rootDir: string): string[] {
  const images = (['fr', 'en'] as const).flatMap(lang => [
    { file: OG_IMAGE[lang] as string, title: undefined as string | undefined },
    ...projects.map(project => ({ file: projectImage(project.id, lang), title: detailView(project, lang, { name: '' }).title })),
  ])
  return images.flatMap(({ file, title }) => {
    const path = join(rootDir, 'public', file)
    if (!existsSync(path)) return [`public${file} (sharing image, 1200×630) does not exist: see assets/brand/LISEZ-MOI.md`]
    const png = readFileSync(path)
    const picture = readPicture(png)
    if (picture?.width !== 1200 || picture.height !== 630) return [`public${file} is not a PNG of 1200×630 pixels`]
    if (png.length > MOST_BYTES) return [`public${file} is over 300 KB`]
    if (title && picture.title !== title) return [`public${file} was drawn for "${picture.title ?? ''}" and the content says "${title}": draw it again (assets/brand/LISEZ-MOI.md)`]
    return []
  })
}
