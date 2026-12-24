import type { ModalKey } from './useDetailModal'

/**
 * The item a detail modal shows. The last one stays while the modal closes, so its content does not vanish during the
 * closing animation; a stale or hidden link drops its query rather than open an empty window.
 * @param key The query parameter of the modal.
 * @param find Finds an item by its id, undefined when it may not be shown.
 * @returns The item, null until the first opening.
 */
export function useShownDetail<Item>(key: ModalKey, find: (id: string) => Item | undefined) {
  const { id, close } = useDetailModal(key)
  const shown = shallowRef<Item | null>(null)
  watchEffect(() => {
    if (!id.value) return
    const item = find(id.value)
    if (item) shown.value = item
    else close()
  })
  return shown
}
