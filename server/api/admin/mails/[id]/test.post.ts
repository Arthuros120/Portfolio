import { idParams } from '../../../../../shared/admin/fields'
import { defineAdminHandler } from '../../../../utils/defineAdminHandler'
import { sendTestMail } from '../../../../utils/sendApplicationMail'

// “Envoyer un test”: to his own address, which no request can change (Spec 22).
export default defineAdminHandler({ params: idParams, fresh: true }, async (_event, { params }) => ({ sentTo: await sendTestMail(params.id) }))
