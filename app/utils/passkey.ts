import type { AuthenticationResponseJSON, PublicKeyCredentialCreationOptionsJSON, PublicKeyCredentialRequestOptionsJSON, RegistrationResponseJSON } from '@simplewebauthn/browser'
import { startAuthentication, startRegistration } from '@simplewebauthn/browser'

/** Sends one request of a ceremony to the area. */
type Send = <Answer>(path: string, options: { method: 'POST', body: Record<string, unknown> }) => Promise<Answer>

/** What the site answers to the first request: the challenge for the device, and the name of the attempt. */
interface Attempt { attemptId: string }

/**
 * Asks the device for the passkey, and the site to check its answer (Spec 21, flows 2 and 4).
 * @param send What sends the requests.
 * @param route `authenticate` opens a session, `confirm` refreshes the open one.
 * @returns Nothing: it throws when the device or the site refuses.
 */
export async function checkPasskey(send: Send, route: 'authenticate' | 'confirm'): Promise<void> {
  const path = `auth/${route}`
  const { attemptId, requestOptions } = await send<Attempt & { requestOptions: PublicKeyCredentialRequestOptionsJSON }>(path, { method: 'POST', body: { verify: false } })
  const response: AuthenticationResponseJSON = await startAuthentication({ optionsJSON: requestOptions })
  await send(path, { method: 'POST', body: { verify: true, attemptId, response } })
}

/**
 * Creates a passkey on the device and saves it on the site (Spec 21, flows 1 and 6).
 * @param send What sends the requests.
 * @param label The name the passkey gets in the area.
 * @param setupToken The token of the container, when nobody is signed in.
 * @returns Nothing: it throws when the device or the site refuses.
 */
export async function registerPasskey(send: Send, label: string, setupToken?: string): Promise<void> {
  const path = 'auth/register'
  const common = { user: { userName: label }, ...(setupToken ? { setupToken } : {}) }
  const { attemptId, creationOptions } = await send<Attempt & { creationOptions: PublicKeyCredentialCreationOptionsJSON }>(path, { method: 'POST', body: { ...common, verify: false } })
  const response: RegistrationResponseJSON = await startRegistration({ optionsJSON: creationOptions })
  await send(path, { method: 'POST', body: { ...common, verify: true, attemptId, response } })
}

/**
 * Names the device in front of him, for the label of its passkey and the line of the menu.
 * @param agent The browser's user agent.
 * @returns `Mac`, `iPhone`…, or nothing when it is not a known one.
 */
export function deviceName(agent: string): string | undefined {
  return ['iPhone', 'iPad', 'Android', 'Macintosh', 'Windows', 'Linux'].find(name => agent.includes(name))?.replace('Macintosh', 'Mac')
}
