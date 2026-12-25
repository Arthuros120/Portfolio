import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { listCvs } from '../../../utils/printedCvs'

// The CVs of the running version, for the screen “CV” (Spec 23).
export default defineAdminHandler({}, () => listCvs())
