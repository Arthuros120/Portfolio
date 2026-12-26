import type { AuditRow } from '#shared/admin/security'
import type { AuditAction } from '#shared/admin/vocabulary'

/** The actions whose name is feminine in French: their result agrees with it, “Connexion, réussie”. */
const FEMININE: readonly AuditAction[] = ['password.opened', 'password.confirmed', 'session.opened', 'session.confirmed', 'session.closed', 'contact.deleted', 'contact.objected', 'application.deleted', 'data.purged']

/** Translates a key of the area. */
type Translate = (key: string, values?: Record<string, string>) => string

/**
 * Says what an entry of the audit log is about.
 * @param entry The entry.
 * @param t What translates.
 * @returns For example “Clé d’accès ajoutée : iPhone d’Arthur”.
 */
export function auditAction(entry: Pick<AuditRow, 'action' | 'target'>, t: Translate): string {
  const { action, target } = entry
  // Every session at once: the entry names none.
  if (action === 'session.revoked' && !target) return t('admin.security.actions.session.allRevoked')
  const name = t(`admin.security.actions.${action}`)
  // A sign-in keeps the name of its passkey, which its browser already says.
  const isNamed = target && (action === 'session.revoked' || !action.startsWith('session.'))
  return isNamed ? t(`admin.security.log.${action === 'mail.sent' ? 'to' : 'on'}`, { action: name, target }) : name
}

/**
 * Says the result of an entry, in the gender of its action.
 * @param entry The entry.
 * @param t What translates.
 * @returns For example “Refusée”.
 */
export function auditResult(entry: Pick<AuditRow, 'action' | 'target' | 'result'>, t: Translate): string {
  const isFeminine = FEMININE.includes(entry.action) || (entry.action === 'session.revoked' && !entry.target)
  return t(`admin.security.log.${entry.result}${isFeminine ? 'Feminine' : ''}`)
}
