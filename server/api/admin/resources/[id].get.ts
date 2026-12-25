import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { files, folder } from '#resources'
import { createError } from 'nuxt/server'
import { z } from 'zod'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

/** The content type of each kind of file, a small picture being the only one shown in place. */
const TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.html': 'text/html; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.zip': 'application/zip',
  '.webp': 'image/webp',
}

// One file of the screen “Ressources” (Spec 30). The identifier is looked up in the list written at build, and never
// joined to a path: the name that is read comes from that list.
export default defineAdminHandler({ params: z.strictObject({ id: z.string().max(80) }) }, async (_event, { params }) => {
  const name = files.get(params.id)
  if (!name) throw createError({ status: 404, message: 'Not found' })
  const kind = extname(name)
  return new Response(new Uint8Array(await readFile(new URL(name, folder))), {
    headers: {
      'content-type': TYPES[kind]!,
      // An SVG or an HTML file opened as a page of the site could run a script: always an attachment.
      'content-disposition': kind === '.webp' ? 'inline' : `attachment; filename="${name}"`,
      // These two repeat the rule of the area: this answer is built by hand, and must never lose them.
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  })
})
