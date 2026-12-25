import { definePasskeyCheck } from '../../../utils/passkeyCheck'
import { refreshSession, requireSession } from '../../../utils/session'

// Fresh sign-in (Spec 21, flow 4): the passkey is checked again inside an open session, before a sensitive action.
export default definePasskeyCheck('session.confirmed', async event => refreshSession((await requireSession(event)).id), { open: false })
