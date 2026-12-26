/**
 * Whether an element has left the screen, so that its endless animations are paused: they would keep the page busy for
 * nobody (Spec 18). False until the browser has said so: without JavaScript, everything moves.
 * @param element The element to watch, present when the component mounts.
 * @returns The flag, to put on the element as `data-away` for the style sheets.
 */
export function useOutOfView(element: Readonly<Ref<HTMLElement | null>>) {
  const away = ref(false)
  let observer: IntersectionObserver | undefined
  onMounted(() => {
    if (!element.value || !('IntersectionObserver' in window)) return
    observer = new IntersectionObserver(entries => (away.value = !entries.at(-1)!.isIntersecting))
    observer.observe(element.value)
  })
  onBeforeUnmount(() => observer?.disconnect())
  return away
}
