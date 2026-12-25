import { idParams } from '../../../../../shared/admin/fields'
import { letterInput } from '../../../../../shared/admin/letters'
import { duplicateLetter } from '../../../../repositories/letters'
import { defineAdminHandler } from '../../../../utils/defineAdminHandler'
import { newLetterAnswer } from '../../../../utils/newLetter'

// The copy of a letter for another application, under the names of that one (Spec 26).
export default defineAdminHandler({ params: idParams, body: letterInput }, async (_event, { params, body }) => newLetterAnswer(await duplicateLetter(params.id, body.applicationId)))
