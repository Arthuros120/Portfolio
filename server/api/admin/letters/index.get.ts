import { letterFilter } from '../../../../shared/admin/letters'
import { listLetters } from '../../../repositories/letters'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// The list of the letters, a page at a time (Spec 26).
export default defineAdminHandler({ query: letterFilter }, (_event, { query }) => listLetters(query))
