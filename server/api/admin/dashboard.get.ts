import { buildDashboard } from '../../utils/dashboard'
import { defineAdminHandler } from '../../utils/defineAdminHandler'
import { countCvs } from '../../utils/printedCvs'

// The dashboard, in one query (Spec 28); the CVs are files of the server (Spec 23).
export default defineAdminHandler({}, async () => {
  const [dashboard, cvs] = await Promise.all([buildDashboard(new Date()), countCvs()])
  return { ...dashboard, cvs }
})
