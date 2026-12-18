/**
 * The first section's wave line docks under the header when the page brings it there, its boat
 * shrinking as it arrives; then the boat moves along the header with the scroll, to the end of the
 * page. Scrolling back undoes it the same way (Spec 12, mockup v7 `hpTick`). From 40rem the header
 * stays on screen and the line docks under it; below, it docks at the top of the screen.
 * Everything follows the scroll position: nothing moves by itself.
 */
export function useHeaderDock(header: Readonly<Ref<HTMLElement | null>>) {
  let frame = 0
  const de = () => document.documentElement

  function tick() {
    frame = 0
    const h = header.value
    const s = document.querySelector<HTMLElement>('[data-wave-first]')
    if (!h || !s) return de().classList.remove('hp-on')
    const stick = getComputedStyle(h).position === 'sticky'
    const hb = h.getBoundingClientRect()
    const r = s.getBoundingClientRect()
    const d = r.bottom - (stick ? hb.bottom : 17)
    const full = r.height || 48
    const lane = 13
    if (d > full || !r.width) return de().classList.remove('hp-on')
    const left = Math.max(0, document.documentElement.scrollHeight - innerHeight - scrollY)
    const done = full - d
    const t = Math.max(0, Math.min(1, (d - lane) / (full - lane)))
    const st = de().style
    st.setProperty('--hp-x', `${(r.left - (stick ? hb.left : 0)).toFixed(1)}px`)
    st.setProperty('--hp-w', `${r.width.toFixed(1)}px`)
    st.setProperty('--hp-y', `${Math.max(0, d - lane).toFixed(1)}px`)
    st.setProperty('--hp-k', (0.55 + 0.45 * t).toFixed(3))
    st.setProperty('--hp-o', (1 - t).toFixed(3))
    st.setProperty('--hp-p', Math.max(0, Math.min(1, done / Math.max(1, done + left))).toFixed(4))
    de().classList.add('hp-on')
  }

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
    de().classList.remove('hp-on')
  })
  // A new page or locale may bring or remove the first line.
  useRouter().afterEach(() => nextTick(schedule))
}
