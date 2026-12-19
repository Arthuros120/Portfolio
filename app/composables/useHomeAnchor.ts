/**
 * Links to a section of the home page from any page: a bare anchor on the home page itself, so the page scrolls
 * without a navigation, and the localized home path followed by the anchor on the annex pages (legal notice, Spec 17).
 * @returns A function that gives the link to a section from its id.
 */
export function useHomeAnchor() {
  const route = useRoute()
  const localePath = useLocalePath()
  const onHome = computed(() => String(route.name ?? '').startsWith('index'))
  return (id: string) => (onHome.value ? `#${id}` : `${localePath('index')}#${id}`)
}
