import { listPasskeys } from '../../../repositories/passkeys'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'

// The passkeys of the security screen (Spec 21).
export default defineAdminHandler({}, () => listPasskeys())
