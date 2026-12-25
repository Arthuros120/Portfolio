import type { RequestEvent } from 'nuxt/server'
import type { AuditAction, AuditResult } from '../../shared/admin/vocabulary'
import { insertAuditEntry } from '../repositories/audit'
import { browserLabel, hashedAddress } from './clientAddress'

/**
 * Makes an entry of the audit log (Spec 21).
 * @param event The request behind the action.
 * @param action What was done, or tried.
 * @param target What it was done to: never a secret, a session id or a full e-mail address.
 * @param result Whether it was done or refused.
 * @returns The entry.
 */
export const auditEntry = (event: RequestEvent, action: AuditAction, target?: string, result: AuditResult = 'ok') => ({ action, target, result, ipHash: hashedAddress(event), browser: browserLabel(event) })

/**
 * Adds one entry to the audit log (Spec 21).
 * @param event The request behind the action.
 * @param action What was done, or tried.
 * @param target What it was done to: never a secret, a session id or a full e-mail address.
 * @param result Whether it was done or refused.
 */
export async function writeAudit(event: RequestEvent, action: AuditAction, target?: string, result: AuditResult = 'ok'): Promise<void> {
  await insertAuditEntry(auditEntry(event, action, target, result))
}
