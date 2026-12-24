import type { ModalKey } from './useDetailModal'

/**
 * Links to the details of an item, above the current page (Spec 02): this page with `?<key>=<id>`, as useDetailModal
 * reads it.
 * @param key The query parameter of the modal.
 * @returns A function that gives the route from the item's id.
 */
export function useDetailLink(key: ModalKey) {
  const route = useRoute()
  const linkHash = useLinkHash()
  return (id: string) => ({ query: { ...route.query, [key]: id }, hash: linkHash.value })
}
