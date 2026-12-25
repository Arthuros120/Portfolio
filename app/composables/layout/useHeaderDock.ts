/** Height kept by the docked line under the header, in pixels. */
const LANE = 13

/** Where the line docks on phones, where the header scrolls away: this far from the top of the screen. */
const PHONE_TOP = 17

/** On phones the docked line stops this far from the edges, away from the system's "previous page" gesture (Spec 25). */
const PHONE_EDGE = 24

/** Where the boat stands on the line at the start and at the end of the page, as shares of its width. */
const BOAT_START = 0.04
const BOAT_END = 0.96

/**
 * Rounds a length to a pixel of the screen: between two, the waves and the boat would blur.
 * @param value A length in CSS pixels.
 * @returns The rounded length, with its unit.
 */
const snap = (value: number) => `${(Math.round(value * devicePixelRatio) / devicePixelRatio).toFixed(3)}px`

/** Where the header and the first wave line stand in the page, at scroll position 0. */
interface DockMeasures {
  /** The screen height at which the line docks: the header's bottom, without the room it makes for the line. */
  dockTop: number
  /** The room the header makes for the docked line, which moves the dock down with it: none on phones. */
  room: number
  /** The bottom of the wave line in the page. */
  lineBottom: number
  /** The height of the wave line's block. */
  lineHeight: number
  /** The left end of the docked line, on the screen. */
  left: number
  /** The width of the line, 0 when it is not displayed. */
  width: number
  /** How far the page can scroll. */
  scrollEnd: number
  /** Half of the boat's width: it is centred on the end of the line already sailed. */
  halfBoat: number
}

/** The docked line, as the boat that is pulled along it reads it (useBoatScrollbar). */
export interface HeaderDock {
  /** Whether the line is docked. */
  docked: Readonly<Ref<boolean>>
  /** The left end of the line, on the screen. */
  left: ComputedRef<number>
  /**
   * Finds where the boat stands for a scroll position, from the last measures.
   * @param scroll The scroll position.
   * @returns The boat's place on the screen, in pixels from its left edge.
   */
  boatAt: (scroll: number) => number
  /**
   * Finds the scroll position that brings the boat to a place: `boatAt` read the other way.
   * @param place The place on the screen, in pixels from its left edge.
   * @returns The scroll position, never above the one where the line is settled under the header.
   */
  scrollAt: (place: number) => number
}

/**
 * The first section's wave line docks under the header when the page brings it there, its boat
 * shrinking as it arrives; then the boat moves along the header with the scroll, to the end of the
 * page. Scrolling back undoes it the same way (Spec 12, mockup v7 `hpTick`). From 40rem the header
 * stays on screen and the line docks under it; below, it docks at the top of the screen.
 * Everything follows the scroll position: nothing moves by itself.
 *
 * The CSS variables sit on the elements that read them, never on `<html>`: a variable is inherited, so
 * there each scroll frame restyled the whole page (Spec 18, #225).
 * @param header The site header element.
 * @param dock The docked line, inside the header.
 * @returns What pulling the boat needs.
 */
export function useHeaderDock(header: Readonly<Ref<HTMLElement | null>>, dock: Readonly<Ref<HTMLElement | null>>): HeaderDock {
  // Reactive: the section marks follow new measures, which a scroll never makes.
  const measured = shallowRef<DockMeasures | null>(null)
  const docked = ref(false)
  const written = new Map<string, string>()

  /**
   * Writes a CSS variable when its value changes.
   * @param element The element that reads it, or an ancestor close to it.
   * @param name The variable's name.
   * @param value Its value.
   */
  function write(element: HTMLElement, name: string, value: string) {
    if (written.get(name) === value) return
    written.set(name, value)
    element.style.setProperty(name, value)
  }

  /**
   * Reads where the header and the first wave line stand.
   * @returns False when the page has no wave line.
   */
  function measure(): boolean {
    measured.value = null
    const firstLine = document.querySelector<HTMLElement>('[data-wave-first]')
    if (!header.value || !dock.value || !firstLine) return false
    const headerStyle = getComputedStyle(header.value)
    const stick = headerStyle.position === 'sticky'
    const headerBox = header.value.getBoundingClientRect()
    const lineBox = firstLine.getBoundingClientRect()
    const left = stick ? lineBox.left : Math.max(PHONE_EDGE, lineBox.left)
    const width = stick ? lineBox.width : Math.min(lineBox.width, document.documentElement.clientWidth - 2 * PHONE_EDGE)
    measured.value = {
      dockTop: stick ? headerBox.height - Number.parseFloat(headerStyle.paddingBottom) : PHONE_TOP,
      room: stick ? LANE : 0,
      lineBottom: lineBox.bottom + scrollY,
      lineHeight: lineBox.height || 48,
      left,
      width: Math.max(0, width),
      scrollEnd: document.documentElement.scrollHeight - innerHeight,
      // The boat's 2.1rem (AppHeader.vue): the root size follows the text size of the accessibility panel.
      halfBoat: 1.05 * Number.parseFloat(getComputedStyle(document.documentElement).fontSize),
    }
    write(dock.value, '--hp-x', `${(left - (stick ? headerBox.left : 0)).toFixed(1)}px`)
    write(dock.value, '--hp-w', `${width.toFixed(1)}px`)
    // What may be pressed above the line stops at the lowest control of the header (Spec 25).
    const controls = [...header.value.querySelectorAll('a, button')].map(control => control.getBoundingClientRect().bottom)
    write(dock.value, '--hp-free', `${Math.max(0, headerBox.top + measured.value.dockTop - Math.max(...controls)).toFixed(1)}px`)
    return true
  }

  /**
   * Finds how far the page is, from the docking of the line to its bottom, once the line is settled.
   * @param from The measures.
   * @returns The scroll position that counts as the start, and the length of the way.
   */
  function way(from: DockMeasures) {
    const start = from.lineBottom - from.dockTop - from.room - from.lineHeight
    return { start, length: Math.max(1, from.scrollEnd - start) }
  }

  /**
   * See HeaderDock.
   * @param scroll The scroll position.
   * @returns The boat's place.
   */
  function boatAt(scroll: number) {
    if (!measured.value) return 0
    const { start, length } = way(measured.value)
    const progress = Math.max(0, Math.min(1, (scroll - start) / length))
    return measured.value.left + measured.value.width * (BOAT_START + (BOAT_END - BOAT_START) * progress)
  }

  /**
   * See HeaderDock.
   * @param place The place on the screen.
   * @returns The scroll position.
   */
  function scrollAt(place: number) {
    if (!measured.value) return scrollY
    const { left, width, lineHeight } = measured.value
    const { start, length } = way(measured.value)
    const progress = Math.min(1, ((place - left) / Math.max(1, width) - BOAT_START) / (BOAT_END - BOAT_START))
    // Pulled to its start, the boat keeps the line under the hand: any higher, the line would leave the header.
    return Math.max(start + lineHeight - LANE, start + length * progress)
  }

  /** Places the docked line for the current scroll position. */
  function place() {
    const measures = measured.value
    const distance = measures ? measures.lineBottom - scrollY - measures.dockTop : 0
    docked.value = !!measures && measures.width > 0 && distance <= measures.lineHeight
    document.documentElement.classList.toggle('hp-on', docked.value)
    if (!docked.value || !measures || !header.value || !dock.value) return
    const { lineHeight, room, scrollEnd, width, halfBoat } = measures
    // The header grows by `room` as the line arrives, which brings the dock closer by as much.
    const arrived = Math.max(0, Math.min(1, (lineHeight - distance) / (lineHeight - LANE - room)))
    const gap = distance - room * arrived
    const done = lineHeight - gap
    const left = Math.max(0, scrollEnd - scrollY)
    const progress = Math.max(0, Math.min(1, done / Math.max(1, done + left)))
    const along = width * (BOAT_START + (BOAT_END - BOAT_START) * progress)
    write(header.value, '--hp-room', arrived.toFixed(3))
    write(dock.value, '--hp-o', arrived.toFixed(3))
    write(dock.value, '--hp-y', `${Math.max(0, gap - LANE).toFixed(1)}px`)
    write(dock.value, '--hp-k', (1 - 0.45 * arrived).toFixed(3))
    write(dock.value, '--hp-p', progress.toFixed(4))
    write(dock.value, '--hp-s', snap(along))
    write(dock.value, '--hp-b', snap(along - halfBoat))
  }

  useScrollFrame(measure, place)
  onBeforeUnmount(() => document.documentElement.classList.remove('hp-on'))
  return { docked, left: computed(() => measured.value?.left ?? 0), boatAt, scrollAt }
}
