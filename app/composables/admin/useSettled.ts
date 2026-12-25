/**
 * Follows a text once he stops typing, so that a search does not ask the site at each letter.
 * @param text What is typed.
 * @param delay How long without a change, in milliseconds.
 * @returns The text, a moment later. Written directly, it changes at once.
 */
export function useSettled(text: Ref<string>, delay = 250): Ref<string> {
  const settled = ref(text.value)
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(text, (value) => {
    clearTimeout(timer)
    timer = setTimeout(() => (settled.value = value), delay)
  })
  onScopeDispose(() => clearTimeout(timer))
  return settled
}
