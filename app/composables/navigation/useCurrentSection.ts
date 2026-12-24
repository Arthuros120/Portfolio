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
  let tops: { id: string, top: number }[] = []

  /**
   * Reads where each section starts in the page.
   * @returns False when the page has no section.
   */
  function measure(): boolean {
    tops = annex.value
      ? []
      : SECTIONS.flatMap((id) => {
          const section = document.getElementById(id)
          return section ? [{ id, top: section.getBoundingClientRect().top + scrollY }] : []
        })
    return tops.length > 0
  }

  /** Finds the section being read; the path while the page sits above every other one. */
  function spy() {
    current.value = tops.findLast(({ top }, index) => index === 0 || top - scrollY < READING_LINE)?.id ?? null
  }

  useScrollFrame(measure, spy)
  return current
}
