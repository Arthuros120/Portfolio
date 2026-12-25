/** The home page's sections, in page order, as the header's spy reads them. */
const SECTIONS = ['path', 'projects', 'skills', 'about', 'recommendations', 'posts', 'contact'] as const

/** How far under the top of the screen a section's top must be to count as the one being read (mockup `spy`). */
const READING_LINE = 150

/** Where a section starts to be the one being read. */
export interface SectionStart { id: typeof SECTIONS[number], scroll: number }

/**
 * The home page's section being read, for the header to mark its link (mockup board Main `spy`, `.navl.cur`): the last
 * section whose top has passed under the header. On an annex page, none.
 * @returns The section's id, or null, and the scroll position from which each section is the one being read.
 */
export function useCurrentSection() {
  const annex = useAnnexPage()
  const current = ref<string | null>(null)
  const starts = shallowRef<SectionStart[]>([])

  /**
   * Reads where each section starts in the page.
   * @returns False when the page has no section.
   */
  function measure(): boolean {
    starts.value = annex.value
      ? []
      : SECTIONS.flatMap((id) => {
          const section = document.getElementById(id)
          return section ? [{ id, scroll: section.getBoundingClientRect().top + scrollY - READING_LINE }] : []
        })
    return starts.value.length > 0
  }

  /** Finds the section being read; the path while the page sits above every other one. */
  function spy() {
    current.value = starts.value.findLast(({ scroll }, index) => index === 0 || scroll < scrollY)?.id ?? null
  }

  useScrollFrame(measure, spy)
  return { current, starts }
}
