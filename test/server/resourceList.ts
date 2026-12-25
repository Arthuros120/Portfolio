import type { ResourceList } from '../../shared/admin/resources'

// What the build would provide as `#resources` (modules/resources): nothing, a test gives its own.
export const list: ResourceList = { resources: [], archive: { id: 'kit-zip', format: 'zip', name: 'kit.zip', bytes: 0, language: null, theme: null, hasAddress: false } }
export const files = new Map<string, string>()
export const folder = ''
