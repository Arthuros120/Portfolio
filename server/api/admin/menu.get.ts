import { countMenu } from '../../repositories/menu'
import { defineAdminHandler } from '../../utils/defineAdminHandler'

// The counts of the side menu (Spec 21).
export default defineAdminHandler({}, () => countMenu())
