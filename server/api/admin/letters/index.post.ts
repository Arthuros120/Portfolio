import { letterInput } from '../../../../shared/admin/letters'
import { createLetter } from '../../../repositories/letters'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { newLetterAnswer } from '../../../utils/newLetter'

// The letter of an application, already filled (Spec 26); an application has one at most.
export default defineAdminHandler({ body: letterInput }, async (_event, { body }) => newLetterAnswer(await createLetter(body.applicationId)))
