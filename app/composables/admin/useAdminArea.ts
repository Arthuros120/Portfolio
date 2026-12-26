import { SESSION_IDLE_LENGTH } from '#shared/admin/session'
import type { OpenSession } from '#shared/admin/session'
import type { PasswordAnswer } from '#shared/admin/passwordSignIn'

/** Why the passkey is asked over a screen: the session ended, or the action needs a check less than five minutes old. */
export type PasskeyReason = 'again' | 'confirm'

/** Thrown by a request when Arthur closes the passkey dialog: nothing was done, and nothing failed. */
export class PasskeyDismissed extends Error {}

/** The requests that leave again after a new sign-in: a reading, or the save of what is still in the fields. */
const SENT_AGAIN = ['GET', 'PATCH', 'PUT']

/** What a request of the area accepts. */
interface AdminRequest { method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE', body?: Record<string, unknown>, query?: Record<string, string | number | undefined> }

/** A request waiting for the passkey, with what lets it leave again or gives it up. */
interface PasskeyRequest { reason: PasskeyReason, isSentAgain: boolean, done: Promise<PasskeyReason>, resolve: (reason: PasskeyReason) => void, reject: (error: Error) => void }

// One state for the whole area. It is safe outside of a component because the area is only drawn in the browser
// (`ssr: false`, config/privateArea.ts): on a server this would be shared between visitors.
const session = shallowRef<OpenSession | null>(null)
const lastAnswerAt = ref(0)
const asked = shallowRef<PasskeyRequest | null>(null)

/**
 * Asks for the passkey over the screen. Requests refused together wait for the same dialog.
 * @param reason Why it is asked.
 * @param isSentAgain Whether the request leaves again by itself, which the dialog then says.
 * @returns A promise kept once the passkey is checked, with what was checked in the end: the session can end while the
 * dialog waits for a mere confirmation.
 */
function askPasskey(reason: PasskeyReason, isSentAgain = false): Promise<PasskeyReason> {
  if (!asked.value) {
    /**
     *
     */
    let settle: Pick<PasskeyRequest, 'resolve' | 'reject'>
    const done = new Promise<PasskeyReason>((resolve, reject) => (settle = { resolve, reject }))
    asked.value = { reason, isSentAgain, done, ...settle! }
  }
  // The dialog promises that what waits leaves again only when all of it does.
  else if (!isSentAgain) asked.value = { ...asked.value, isSentAgain }
  return asked.value.done
}

/**
 * Reads in a refusal whether the passkey would lift it.
 * @param error What the request threw.
 * @returns The reason to ask it, or null for any other error.
 */
function passkeyReason(error: unknown): PasskeyReason | null {
  const { status, data } = error as { status?: number, data?: { data?: { reason?: string } } }
  if (status === 401) return 'again'
  return status === 403 && data?.data?.reason === 'fresh-sign-in' ? 'confirm' : null
}

/**
 * Sends one request to the area, as it is.
 * @param path The route, after `/api/admin/`.
 * @param options The method, the body and the query.
 * @returns The answer.
 */
async function send<Answer>(path: string, options: AdminRequest = {}): Promise<Answer> {
  // The site refuses a change without this type, body or not (Spec 21, "Requests from other sites").
  const answer = await $fetch<Answer>(`/api/admin/${path}`, { ...options, retry: 0, headers: { 'content-type': 'application/json' } })
  lastAnswerAt.value = Date.now()
  return answer as Answer
}

/**
 * Sends a request of a screen. When the session has ended, or when the action needs a recent check, the passkey is asked
 * over the screen and the same request leaves again: what is typed never leaves the fields (Spec 21, "Session ended").
 * After a new sign-in, a deletion or a sending does not leave by itself: it may have waited for hours.
 * @param path The route, after `/api/admin/`.
 * @param options The method, the body and the query.
 * @returns The answer; it throws `PasskeyDismissed` when he closes the dialog, or when he has to ask for it again.
 */
async function request<Answer>(path: string, options: AdminRequest = {}): Promise<Answer> {
  for (;;) {
    try {
      return await send<Answer>(path, options)
    }
    catch (error) {
      const reason = passkeyReason(error)
      // Without a session on the screen, he has just signed out: nothing is asked again.
      if (!reason || !session.value) throw error
      const isSentAgain = SENT_AGAIN.includes(options.method ?? 'GET')
      const checked = await askPasskey(reason, isSentAgain)
      if (checked === 'again' && !isSentAgain) throw new PasskeyDismissed('To be asked for again')
    }
  }
}

/**
 * Reads the open session.
 * @returns Whether there is one; it throws when the site does not answer.
 */
async function readSession(): Promise<boolean> {
  try {
    session.value = await send<OpenSession>('auth/session')
  }
  catch (error) {
    if ((error as { status?: number }).status !== 401) throw error
    session.value = null
  }
  return !!session.value
}

/**
 * Opens a session; throws when the device or the site refuses.
 * @param answer The password and its code; the passkey is asked when they are left out.
 */
async function signIn(answer?: PasswordAnswer): Promise<void> {
  if (answer) await send('auth/password', { method: 'POST', body: { ...answer } })
  else await checkPasskey(send, 'authenticate')
  await readSession()
}

/** Ends the session on the site, then on the screen. */
async function signOut(): Promise<void> {
  await send('auth/sign-out', { method: 'POST' }).catch((error: { status?: number }) => {
    // Already ended: there is nothing left to end.
    if (error.status !== 401) throw error
  })
  session.value = null
  dismissPasskey()
}

/** Ends every session, this one too, after a recent check of the passkey; throws when the site refuses. */
async function signOutEverywhere(): Promise<void> {
  await request('sessions', { method: 'DELETE' })
  session.value = null
}

/**
 * Answers the passkey dialog: checks who is there, then lets the waiting requests leave again.
 * @param answer The password and its code; the passkey is asked when they are left out.
 */
async function answerPasskey(answer?: PasswordAnswer): Promise<void> {
  const answered = asked.value
  if (!answered) return
  try {
    if (answered.reason === 'again') await signIn(answer)
    else if (answer) await send('auth/confirm-password', { method: 'POST', body: { ...answer } })
    else await checkPasskey(send, 'confirm')
  }
  catch (error) {
    // The session ended while the dialog waited: it now asks to sign in.
    if (asked.value && passkeyReason(error) === 'again') asked.value = { ...asked.value, reason: 'again' }
    throw error
  }
  // Closed while the device asked: these requests are already given up.
  answered.resolve(answered.reason)
  if (asked.value?.done === answered.done) asked.value = null
}

/** Asks for a new sign-in once the time without activity is over, without a request: it would count as one. */
function expire(): void {
  if (session.value) askPasskey('again').catch(() => {})
}

/** Closes the passkey dialog without a check: the waiting requests are given up. */
function dismissPasskey(): void {
  asked.value?.reject(new PasskeyDismissed('The passkey was not checked'))
  asked.value = null
}

/** When the session ends if nothing is done, in milliseconds since 1970. */
const endsAt = computed(() => session.value ? Math.min(lastAnswerAt.value + SESSION_IDLE_LENGTH, Date.parse(session.value.expiresAt)) : 0)

/**
 * The private area as its screens see it: the session, and the requests (Spec 21).
 * @returns The session's state and what acts on it.
 */
export const useAdminArea = () => ({ session, lastAnswerAt, endsAt, asked, readSession, signIn, signOut, signOutEverywhere, expire, answerPasskey, dismissPasskey, send, request })
