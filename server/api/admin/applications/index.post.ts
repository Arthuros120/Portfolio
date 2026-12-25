import { applicationInput } from '../../../../shared/admin/applications'
import { createApplication } from '../../../repositories/applications'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// A new application (Spec 28): a job title and a company are enough.
export default defineAdminHandler({ body: applicationInput }, async (_event, { body }) => ({ id: (await createApplication(body)).id }))
