import { newCodeKey } from '#shared/admin/passwordSignIn'
import type { NewPassword } from '#shared/admin/passwordSignIn'

/** Sends one request to the area. */
type Send = <Answer>(path: string, options: { method: 'POST', body: Record<string, unknown> }) => Promise<Answer>

/**
 * Starts a setup of the password and its codes.
 * @returns Empty fields and a new key.
 */
export const emptyPassword = (): NewPassword => ({ password: '', code: '', key: newCodeKey() })

/**
 * Saves the password and the key of its codes on the site (Spec 21, flow 8).
 * @param send What sends the request.
 * @param typed What the fields hold.
 * @param setupToken The token of the container, when nobody is signed in.
 * @returns Nothing: it throws when the site refuses.
 */
export async function registerPassword(send: Send, typed: NewPassword, setupToken?: string): Promise<void> {
  await send('auth/register-password', { method: 'POST', body: { ...typed, code: typed.code.replace(/\D/g, ''), ...(setupToken ? { setupToken } : {}) } })
}
