/**
 * The first section's wave line docks under the header when the page brings it there, its boat
 * shrinking as it arrives; then the boat moves along the header with the scroll, to the end of the
 * page. Scrolling back undoes it the same way (Spec 12, mockup v7 `hpTick`). From 40rem the header
 * stays on screen and the line docks under it; below, it docks at the top of the screen.
 * Everything follows the scroll position: nothing moves by itself.
 * @param header The site header element.
 */
export function useHeaderDock(header: Readonly<Ref<HTMLElement | null>>) {
  let frame = 0
  /**
   * The root element, which carries the `hp-on` class and the dock's CSS variables.
   * @returns The <html> element.
   */
  const root = () => document.documentElement

  /** Places the docked line for the current scroll position, once per animation frame. */
  function tick() {
    frame = 0
    const headerElement = header.value
    const firstLine = document.querySelector<HTMLElement>('[data-wave-first]')
    if (!headerElement || !firstLine) {
      root().classList.remove('hp-on')
      return
    }
    const stick = getComputedStyle(headerElement).position === 'sticky'
    const headerBox = headerElement.getBoundingClientRect()
    const lineBox = firstLine.getBoundingClientRect()
    const gap = lineBox.bottom - (stick ? headerBox.bottom : 17)
    const full = lineBox.height || 48
    const lane = 13
    if (gap > full || !lineBox.width) {
      root().classList.remove('hp-on')
      return
    }
    const left = Math.max(0, document.documentElement.scrollHeight - innerHeight - scrollY)
    const done = full - gap
    const arrival = Math.max(0, Math.min(1, (gap - lane) / (full - lane)))
    const style = root().style
    style.setProperty('--hp-x', `${(lineBox.left - (stick ? headerBox.left : 0)).toFixed(1)}px`)
    style.setProperty('--hp-w', `${lineBox.width.toFixed(1)}px`)
    style.setProperty('--hp-y', `${Math.max(0, gap - lane).toFixed(1)}px`)
    style.setProperty('--hp-k', (0.55 + 0.45 * arrival).toFixed(3))
    style.setProperty('--hp-o', (1 - arrival).toFixed(3))
    style.setProperty('--hp-p', Math.max(0, Math.min(1, done / Math.max(1, done + left))).toFixed(4))
    root().classList.add('hp-on')
  }

  /** Asks for one tick on the next animation frame, however many scroll events come. */
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(tick)
  }
  onMounted(() => {
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    schedule()
  })
  onBeforeUnmount(() => {
    removeEventListener('scroll', schedule)
    removeEventListener('resize', schedule)
    cancelAnimationFrame(frame)
    root().classList.remove('hp-on')
  })
  // A new page or locale may bring or remove the first line.
  useRouter().afterEach(() => nextTick(schedule))
}
