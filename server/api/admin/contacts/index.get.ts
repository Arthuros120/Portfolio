import { contactFilter } from '../../../../shared/admin/contacts'
import { listContacts } from '../../../repositories/contacts'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// The book, a page at a time (Spec 22).
export default defineAdminHandler({ query: contactFilter }, (_event, { query }) => listContacts(query))
