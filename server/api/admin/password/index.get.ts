import { savedPasswordSignIn } from '../../../repositories/passwordSignIn'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { isPasswordClosed } from '../../../utils/passwordSignIn'

// The state of the password and code, for the security screen (Spec 21): none of its secrets.
export default defineAdminHandler({}, async () => {
  const saved = await savedPasswordSignIn()
  return { saved: saved ? { createdAt: saved.createdAt, lastUsedAt: saved.lastUsedAt, isClosed: isPasswordClosed(saved) } : null }
})
