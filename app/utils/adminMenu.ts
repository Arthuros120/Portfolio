import type { MenuCounts } from '#shared/admin/session'
import { CV_FILES } from '#shared/cv/files'

/** The groups of the side menu, in their order: what he follows, what he writes, what he sets. */
export const ADMIN_MENU_GROUPS = ['tracking', 'documents', 'settings'] as const

/** One entry of the side menu. */
export interface AdminMenuEntry {
  /** The name of its text, `admin.menu.<key>`. */
  key: string
  to: string
  icon: string
  group: typeof ADMIN_MENU_GROUPS[number]
  /** On a phone it stands in the bar at the bottom, under this shorter name (`admin.menu.tabs.<key>`). */
  isTab?: boolean
  /** Its count, when it has one: read from the server, or known here. */
  count?: keyof MenuCounts | number
}

/** The side menu, in the order of the mockup (ergonomics of 2026-12-26: three groups, a bar of tabs on a phone). */
export const adminMenu: AdminMenuEntry[] = [
  { key: 'dashboard', to: '/admin', icon: 'layout-dashboard', group: 'tracking', isTab: true },
  { key: 'applications', to: '/admin/candidatures', icon: 'briefcase', count: 'applications', group: 'tracking', isTab: true },
  { key: 'contacts', to: '/admin/contacts', icon: 'users', count: 'contacts', group: 'tracking', isTab: true },
  { key: 'letters', to: '/admin/lettres', icon: 'pen-line', count: 'letters', group: 'documents', isTab: true },
  { key: 'cvs', to: '/admin/cv', icon: 'file-text', count: CV_FILES.length, group: 'documents' },
  { key: 'resources', to: '/admin/ressources', icon: 'folder', group: 'documents' },
  { key: 'security', to: '/admin/securite', icon: 'shield', group: 'settings' },
]

/** The side menu by group, each with its entries. */
export const adminMenuGroups = ADMIN_MENU_GROUPS.map(name => ({ name, entries: adminMenu.filter(entry => entry.group === name) }))

/** The entries of the bar at the bottom of a phone; the others stand behind “Plus”. */
export const adminTabs = adminMenu.filter(entry => entry.isTab)

/**
 * Finds the entry of the menu a screen belongs to: `/admin/candidatures/12` is in the applications.
 * @param path The address, without its query.
 * @returns The entry, or nothing outside of the menu.
 */
export function adminMenuEntry(path: string): AdminMenuEntry | undefined {
  return adminMenu.find(({ to }) => path === to || (to !== '/admin' && path.startsWith(`${to}/`)))
}
