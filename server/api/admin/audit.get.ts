import { countObjections, lastAuditEntries } from '../../repositories/audit'
import { defineAdminHandler } from '../../utils/defineAdminHandler'

/** How many entries the security screen shows. Refusals apart: anyone can cause them, and would push the others out. */
const SHOWN = { ok: 20, refused: 5 }

// The end of the audit log and the number of objections (Spec 21, “Audit and alerts”).
export default defineAdminHandler({}, async () => {
  const [done, refused, objections] = await Promise.all([lastAuditEntries('ok', SHOWN.ok), lastAuditEntries('refused', SHOWN.refused), countObjections()])
  const entries = [...done, ...refused].sort((first, second) => second.id - first.id)
  return { entries: entries.map(entry => ({ ...entry, id: String(entry.id) })), objections }
})
