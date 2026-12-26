import { expect, it } from 'vitest'
import { auditAction, auditResult } from '../../app/utils/adminSecurity'
import messages from '../../i18n/locales/admin.fr.json'
import { AUDIT_ACTIONS } from '../../shared/admin/vocabulary'
import { boardPasskeys } from '../../server/database/boardData'

/**
 * Reads a text of the area, as vue-i18n does.
 * @param key Its key.
 * @param values What it names.
 * @returns The text; it throws when there is none.
 */
function translate(key: string, values: Record<string, string> = {}): string {
  const text = key.split('.').reduce<unknown>((part, name) => (part as Record<string, unknown>)?.[name], messages)
  if (typeof text !== 'string') throw new Error(`no text for ${key}`)
  return text.replace(/\{(\w+)\}/g, (_match, name: string) => values[name]!)
}

it('has a text for every action of the log', () => {
  for (const action of AUDIT_ACTIONS) for (const result of ['ok', 'refused'] as const) {
    expect(auditAction({ action, target: null }, translate)).toBeTruthy()
    expect(auditResult({ action, target: null, result }, translate)).toMatch(/^(?:Réussi|Refusé)e?$/)
  }
})

it('writes the entries as the board does', () => {
  expect(auditAction({ action: 'mail.sent', target: 'c…@entreprise-a.example' }, translate)).toBe('E-mail envoyé à c…@entreprise-a.example')
  expect(auditAction({ action: 'passkey.added', target: 'iPhone d’Arthur' }, translate)).toBe('Clé d’accès ajoutée : iPhone d’Arthur')
  expect(auditAction({ action: 'session.opened', target: 'Mac' }, translate)).toBe('Connexion')
  expect(auditResult({ action: 'session.opened', target: null, result: 'refused' }, translate)).toBe('Refusée')
  expect(auditAction({ action: 'session.revoked', target: null }, translate)).toBe('Déconnexion partout')
})

it('gives the made-up passkeys ids that a browser can decode, or they would stop the creation of a real one', () => {
  for (const { credentialId } of boardPasskeys) expect(() => atob(credentialId.replaceAll('-', '+').replaceAll('_', '/')), credentialId).not.toThrow()
})
