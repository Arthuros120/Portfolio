import { applicationFilter } from '../../../../shared/admin/applications'
import { listApplications } from '../../../repositories/applications'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// The list of the applications, a page at a time (Spec 28).
export default defineAdminHandler({ query: applicationFilter }, (_event, { query }) => listApplications(query))
