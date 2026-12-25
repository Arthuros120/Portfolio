/**
 * Whether the screen is as narrow as a phone, at the width where the mockup changes its lists.
 * @returns A reference that follows the window.
 */
export function useIsPhone(): Readonly<Ref<boolean>> {
  const query = matchMedia('(width <= 43.75rem)')
  const isPhone = ref(query.matches)
  /** Follows the window. */
  const update = () => {
    isPhone.value = query.matches
  }
  query.addEventListener('change', update)
  onScopeDispose(() => query.removeEventListener('change', update))
  return isPhone
}
