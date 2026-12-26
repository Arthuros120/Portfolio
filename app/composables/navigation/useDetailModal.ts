import type { LocationQuery } from 'vue-router'

/** Query parameters that open a detail modal (Spec 02). `image` belongs to the lightbox above a project. */
export const MODAL_KEYS = ['project', 'step'] as const
export type ModalKey = typeof MODAL_KEYS[number]

/**
 * Copies a route query without some of its keys.
 * @param query The route query.
 * @param keys The keys to leave out.
 * @returns The query without those keys.
 */
function without(query: LocationQuery, ...keys: string[]) {
  return Object.fromEntries(Object.entries(query).filter(([name]) => !keys.includes(name)))
}

/**
 * One detail modal driven by the router query (Spec 02, GLOBAL): `?project=monorga`, `?step=…`.
 * Opening pushes a history entry, so Back closes it and Forward reopens it; a cold deep link opens it
 * on load. Closing goes Back when the entry is ours, and otherwise replaces the URL without the key.
 * @param key The query parameter of this modal.
 * @returns The open item's id, an `isOpen` model for the modal, and `open` and `close`.
 */
export function useDetailModal(key: ModalKey) {
  const route = useRoute()
  const router = useRouter()
  const id = computed(() => {
    const value = route.query[key]
    return typeof value === 'string' && value ? value : null
  })

  /**
   * Opens the modal on one item.
   * @param value The item's id, written in the URL.
   */
  function open(value: string) {
    router.push({ query: { ...route.query, [key]: value }, hash: route.hash })
  }

  /** Closes the modal: Back when its history entry is ours, so Forward can reopen it. */
  function close() {
    if (!id.value) return
    const closed = router.resolve({ query: without(route.query, key, 'image'), hash: route.hash })
    if (import.meta.client && window.history.state?.back === closed.fullPath) router.back()
    else router.replace(closed)
  }

  const isOpen = computed({
    get: () => id.value !== null,
    set: (value) => {
      if (!value) close()
    },
  })

  return { id, isOpen, open, close }
}

/**
 * Whether a detail modal is still closing: its address is gone, its animation is not over yet.
 * @returns The flag, set by the modal itself.
 */
export function useModalClosing() {
  return useState('modal-closing', () => false)
}

/**
 * Whether any detail modal is on the screen: the boat scene pauses behind it (Spec 04). It counts until its closing
 * animation is over: the scene starting again in the middle of it took the frames it needed (issue 229).
 * @returns True while a modal key is in the URL or a modal is closing.
 */
export function useAnyModalOpen() {
  const route = useRoute()
  const closing = useModalClosing()
  return computed(() => closing.value || MODAL_KEYS.some(modalKey => typeof route.query[modalKey] === 'string'))
}
