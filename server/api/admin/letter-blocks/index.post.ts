import { letterBlockInput } from '../../../../shared/admin/letters'
import { createLetterBlock } from '../../../repositories/letterBlocks'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// A new base paragraph (Spec 26).
export default defineAdminHandler({ body: letterBlockInput }, async (_event, { body }) => ({ id: await createLetterBlock(body) }))
