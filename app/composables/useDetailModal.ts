import type { LocationQuery } from 'vue-router'

/** Query parameters that open a detail modal (Spec 02). `image` belongs to the lightbox above a project. */
export const MODAL_KEYS = ['project', 'step'] as const
export type ModalKey = typeof MODAL_KEYS[number]

function without(query: LocationQuery, ...keys: string[]) {
  return Object.fromEntries(Object.entries(query).filter(([k]) => !keys.includes(k)))
}

/**
 * One detail modal driven by the router query (Spec 02, GLOBAL): `?project=monorga`, `?step=…`.
 * Opening pushes a history entry, so Back closes it and Forward reopens it; a cold deep link opens it
 * on load. Closing goes Back when the entry is ours, and otherwise replaces the URL without the key.
 */
export function useDetailModal(key: ModalKey) {
  const route = useRoute()
  const router = useRouter()
  const id = computed(() => {
    const value = route.query[key]
    return typeof value === 'string' && value ? value : null
  })

  function open(value: string) {
    router.push({ query: { ...route.query, [key]: value }, hash: route.hash })
  }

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

/** True while any detail modal is open: the boat scene pauses its animation (hook for #23). */
export function useAnyModalOpen() {
  const route = useRoute()
  return computed(() => MODAL_KEYS.some(k => typeof route.query[k] === 'string'))
}
