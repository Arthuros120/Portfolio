import { list } from '#resources'
import type { ResourcesAnswer } from '../../../../shared/admin/resources'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { listCvFiles } from '../../../utils/printedCvs'

// The list of the screen “Ressources” (Spec 30), as the build wrote it, with the CVs of the running version.
export default defineAdminHandler({}, async (): Promise<ResourcesAnswer> => ({ ...list, cvs: await listCvFiles() }))
