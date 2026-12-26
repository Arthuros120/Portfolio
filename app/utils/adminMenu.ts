import type { MenuCounts } from '#shared/admin/session'
import { CV_FILES } from '#shared/cv/files'

/** One entry of the side menu. */
export interface AdminMenuEntry {
  /** The name of its text, `admin.menu.<key>`. */
  key: string
  to: string
  icon: string
  /** Its count, when it has one: read from the server, or known here. */
  count?: keyof MenuCounts | number
}

/** The side menu, in the order of the mockup. */
export const adminMenu: AdminMenuEntry[] = [
  { key: 'dashboard', to: '/admin', icon: 'layout-dashboard' },
  { key: 'applications', to: '/admin/candidatures', icon: 'briefcase', count: 'applications' },
  { key: 'contacts', to: '/admin/contacts', icon: 'users', count: 'contacts' },
  { key: 'letters', to: '/admin/lettres', icon: 'pen-line', count: 'letters' },
  { key: 'cvs', to: '/admin/cv', icon: 'file-text', count: CV_FILES.length },
  { key: 'resources', to: '/admin/ressources', icon: 'folder' },
  { key: 'security', to: '/admin/securite', icon: 'shield' },
]

/**
 * Finds the entry of the menu a screen belongs to: `/admin/candidatures/12` is in the applications.
 * @param path The address, without its query.
 * @returns The entry, or nothing outside of the menu.
 */
export function adminMenuEntry(path: string): AdminMenuEntry | undefined {
  return adminMenu.find(({ to }) => path === to || (to !== '/admin' && path.startsWith(`${to}/`)))
}
