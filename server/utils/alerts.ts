import { useRuntimeConfig } from 'nuxt/server'
import type { RequestEvent } from 'nuxt/server'
import siteContent from '#mail-content'
import { isKnownBrowser } from '../repositories/audit'
import { browserLabel } from './clientAddress'
import { isMailReady, sendMail } from './sendMail'

/** How long a sign-in waits for its alert, in milliseconds. */
const PATIENCE = 5_000

/** What happened, by alert: its subject and its first sentence. */
const ALERTS = {
  'passkey-added': { subject: 'Une clé d’accès a été ajoutée', text: 'Une clé d’accès vient d’être ajoutée à ton espace privé' },
  'password-saved': { subject: 'Un mot de passe a été enregistré', text: 'Un mot de passe et son code viennent d’être enregistrés pour ton espace privé' },
  'new-browser': { subject: 'Connexion depuis un nouveau navigateur', text: 'Une connexion à ton espace privé vient d’un navigateur jamais vu depuis un an' },
  'cloned-passkey': { subject: 'Une clé d’accès a peut-être été copiée', text: 'Une connexion a été refusée : le compteur de cette clé d’accès est revenu en arrière, une copie en circule peut-être' },
}

/**
 * Writes to Arthur that something happened to the access of his area (Spec 21, “Audit and alerts”). An alert that cannot
 * leave never stops what it tells about: the audit log keeps it.
 * @param event The request behind it.
 * @param alert What happened.
 * @param passkeyLabel The label of the passkey; none for the password and its code.
 */
export async function sendAlert(event: RequestEvent, alert: keyof typeof ALERTS, passkeyLabel?: string): Promise<void> {
  if (!isMailReady()) return
  const { subject, text } = ALERTS[alert]
  const { profile, contact } = siteContent
  const { mail, adminOrigin } = useRuntimeConfig()
  const way = passkeyLabel === undefined ? 'Moyen de connexion : mot de passe et code' : `Clé d’accès : ${passkeyLabel}`
  const when = new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'long', timeStyle: 'short' })
  const sending = sendMail({
    from: { name: profile.name, address: mail.from },
    to: { name: profile.name, address: contact.email },
    replyTo: contact.email,
    subject,
    text: `${text}.\n\n${way}\nNavigateur : ${browserLabel(event)}\nDate : ${when}\n\nSi ce n’est pas toi, ouvre l’écran Sécurité, ferme les sessions et retire la clé ou le mot de passe : ${adminOrigin}/admin/securite\n`,
    headers: { 'Auto-Submitted': 'auto-generated' },
    attachments: [],
  }).catch((error: Error) => console.warn(`[admin] an alert did not leave: ${error.message}`))
  let timer: NodeJS.Timeout | undefined
  await Promise.race([sending, new Promise((resolve) => {
    timer = setTimeout(resolve, PATIENCE)
  })])
  clearTimeout(timer)
}

/**
 * Writes to Arthur when a sign-in comes from a browser the audit log does not know. To call before the sign-in is logged.
 * @param event The request.
 * @param passkeyLabel The label of the passkey; none for the password and its code.
 */
export async function alertNewBrowser(event: RequestEvent, passkeyLabel?: string): Promise<void> {
  try {
    if (!await isKnownBrowser(browserLabel(event))) await sendAlert(event, 'new-browser', passkeyLabel)
  }
  catch {
    // The session is open by now: an error here would refuse a sign-in that took place.
    console.warn('[admin] the browser of a sign-in could not be checked')
  }
}
