import { createError } from 'nuxt/server'
import { z } from 'zod'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { CV_IDS, readCv } from '../../../utils/printedCvs'

// One of the eight CVs, to download (Spec 23): the same file as the public one, also while the site offers none.
export default defineAdminHandler({ params: z.strictObject({ id: z.enum(CV_IDS) }) }, async (_event, { params }) => {
  const cv = await readCv(params.id)
  if (!cv) throw createError({ status: 404, message: 'Not found' })
  return new Response(cv.bytes, {
    // The last two repeat the rule of the area: this answer is built by hand, and must never lose them.
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename="${cv.fileName}"`,
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  })
})
