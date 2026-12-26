import { definePasskeyCheck } from '../../../utils/passkeyCheck'
import { createSession } from '../../../utils/session'

// Sign-in (Spec 21, flow 2). Open to everyone: it answers the same way whether a passkey exists or not.
export default definePasskeyCheck('session.opened', (event, passkey) => createSession(event, passkey.id), { open: true })
