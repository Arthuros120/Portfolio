/** The home page's sections, in page order, as the header's spy reads them. */
const SECTIONS = ['path', 'projects', 'skills', 'about', 'recommendations', 'posts', 'contact'] as const

/** How far under the top of the screen a section's top must be to count as the one being read (mockup `spy`). */
const READING_LINE = 150

/**
 * The home page's section being read, for the header to mark its link (mockup board Main `spy`, `.navl.cur`): the last
 * section whose top has passed under the header. On an annex page, none.
 * @returns The section's id, or null.
 */
export function useCurrentSection() {
  const annex = useAnnexPage()
  const current = ref<string | null>(null)
  let frame = 0

  /** Finds the section being read; the path while the page sits above every other one. */
  function spy() {
    frame = 0
    if (annex.value) {
      current.value = null
      return
    }
    let found: string | null = null
    for (const id of SECTIONS) {
      const section = document.getElementById(id)
      if (section && (found === null || section.getBoundingClientRect().top < READING_LINE)) found = id
    }
    current.value = found
  }

  /** Spies once per frame at most while the page scrolls. */
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(spy)
  }

  onMounted(() => {
    addEventListener('scroll', onScroll, { passive: true })
    spy()
  })
  onBeforeUnmount(() => {
    removeEventListener('scroll', onScroll)
    cancelAnimationFrame(frame)
  })
  watch(annex, () => nextTick(spy))
  return current
}
