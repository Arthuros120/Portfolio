import type { PROJECT_COVERS } from '#shared/content/sections'

// The waiting drawings of the project cards (mockup board Main, symbols a-org, a-boat, a-book, a-wait), kept until
// Arthur's real visuals arrive (Spec 05). Each drawing is a list of shapes on a 320 × 200 view box; the class names
// the token that paints it (ProjectArt.vue), so the drawings follow the theme.

/** One SVG shape: its tag, its paint class and its attributes. */
export type ArtShape = [tag: 'rect' | 'circle' | 'path', paint: string, attributes: Record<string, number | string>]

type ProjectCover = typeof PROJECT_COVERS[number]

const frame: ArtShape[] = [
  ['rect', 'card', { x: 14, y: 12, width: 292, height: 176, rx: 8 }],
  ['rect', 'primary', { x: 24, y: 18, width: 40, height: 10, rx: 5 }],
  ['circle', 'sea-2', { cx: 292, cy: 23, r: 6 }],
]

/**
 * A small person card of the directory: avatar, name line and role line.
 * @param left The card's left edge.
 * @param avatar The paint of the avatar.
 * @param name The length of the name line.
 * @param role The length of the role line.
 * @returns Its shapes.
 */
function person(left: number, avatar: string, name: number, role: number): ArtShape[] {
  return [
    ['rect', 'card', { x: left, y: 104, width: 68, height: 28, rx: 6 }],
    ['circle', avatar, { cx: left + 14, cy: 118, r: 7 }],
    ['path', 'stroke-primary', { d: `M${left + 26} 114h${name}` }],
    ['path', 'line', { d: `M${left + 26} 123h${role}` }],
    ['rect', 'chip', { x: left + 10, y: 144, width: 48, height: 14, rx: 7 }],
    ['rect', 'elevated', { x: left + 18, y: 164, width: 32, height: 10, rx: 5 }],
  ]
}

/**
 * A tile of the booking catalogue: picture band, title and line.
 * @param left The tile's left edge.
 * @param top The tile's top edge.
 * @param band The paint of the picture band.
 * @param title The length of the title.
 * @param line The length of the line under it.
 * @returns Its shapes.
 */
function offer(left: number, top: number, band: string, title: number, line: number): ArtShape[] {
  return [
    ['rect', 'card', { x: left, y: top, width: 78, height: 64, rx: 6 }],
    ['rect', band, { x: left, y: top, width: 78, height: 30, rx: 6 }],
    ['path', 'stroke-primary', { d: `M${left + 8} ${top + 40}h${title}` }],
    ['path', 'line', { d: `M${left + 8} ${top + 50}h${line}` }],
  ]
}

const wave = 'q20-10 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0'
// The days of the calendar; the 22nd is the chosen one, drawn on its own.
const days = [76, 90, 104].flatMap(top => [212, 226, 240, 254, 268, 282].map(left => [left, top]))
  .filter(([left, top]) => !(left === 240 && top === 90) && !(top === 104 && left === 282))

/** The shapes of each drawing; the sailboat's boat itself is app/assets/svg/boat.svg. */
export const PROJECT_ART: Record<ProjectCover, { back: ArtShape[], front: ArtShape[] }> = {
  // An organisation chart and its directory (MonOrga): only an illustration, never the real application (Spec 05).
  directory: {
    back: [
      ...frame,
      ['path', 'line', { d: 'M14 34h292M70 34v154' }],
      ['rect', 'elevated', { x: 188, y: 18, width: 84, height: 10, rx: 5 }],
      ['rect', 'chip', { x: 22, y: 44, width: 40, height: 12, rx: 4 }],
      ['path', 'line', { d: 'M26 68h30M26 82h24M26 96h32M26 110h20' }],
      ['path', 'line', { d: 'M188 80v12M116 104V92h144v12M188 92v12M116 132v12M188 132v12M260 132v12' }],
      ['rect', 'primary', { x: 148, y: 48, width: 80, height: 32, rx: 6 }],
      ['circle', 'paper', { cx: 164, cy: 64, r: 8 }],
      ['path', 'stroke-paper', { d: 'M178 59h38M178 69h24' }],
      ...person(82, 'sea-1', 30, 20),
      ...person(154, 'sea-2', 26, 32),
      ...person(226, 'sea-1', 32, 18),
    ],
    front: [],
  },
  // The boat of the scene on its sea (this portfolio).
  sailboat: {
    back: [
      ['circle', 'chip', { cx: 252, cy: 48, r: 22 }],
      ['path', 'cloud', { d: 'M40 58a12 12 0 0 1 22-6 10 10 0 0 1 16 8 8 8 0 0 1-2 16H42a9 9 0 0 1-2-18z' }],
      ['path', 'sea-1', { d: `M0 146${wave}V200H0z` }],
    ],
    front: [
      ['path', 'sea-2', { d: `M0 160${wave.replaceAll('-10', '-9')}V200H0z` }],
      ['path', 'sea-3', { d: `M-20 178${wave.replaceAll('-10', '-9')}t40 0V200H-20z` }],
    ],
  },
  // A booking marketplace: offers and a calendar (Lifespanning).
  booking: {
    back: [
      ...frame,
      ['path', 'line', { d: 'M14 34h292' }],
      ['rect', 'elevated', { x: 76, y: 18, width: 110, height: 10, rx: 5 }],
      ...offer(24, 44, 'sea-1', 40, 56),
      ...offer(110, 44, 'chip', 48, 36),
      ...offer(24, 116, 'sea-2', 34, 60),
      ...offer(110, 116, 'sea-1', 44, 52),
      ['rect', 'chip', { x: 198, y: 44, width: 98, height: 136, rx: 8 }],
      ['path', 'stroke-primary', { d: 'M208 58h42' }],
      ...days.map(([left, top]): ArtShape => ['circle', 'muted', { cx: left!, cy: top!, r: 3 }]),
      ['circle', 'primary', { cx: 240, cy: 90, r: 6.5 }],
      ['rect', 'paper', { x: 208, y: 120, width: 24, height: 14, rx: 7 }],
      ['rect', 'primary', { x: 236, y: 120, width: 24, height: 14, rx: 7 }],
      ['rect', 'paper', { x: 264, y: 120, width: 24, height: 14, rx: 7 }],
      ['rect', 'ink', { x: 208, y: 148, width: 80, height: 20, rx: 10 }],
    ],
    front: [],
  },
  // An empty frame on a pier: the visuals are still to come (CashBa, RunningMap).
  waiting: {
    back: [
      ['path', 'sea-1', { d: `M0 150${wave}V200H0z` }],
      ['path', 'line', { d: 'M70 128v40M130 128v44M190 128v44M250 128v40' }],
      ['rect', 'card', { x: 44, y: 118, width: 232, height: 12, rx: 3 }],
      ['rect', 'dashed', { x: 124, y: 62, width: 72, height: 56, rx: 4 }],
      ['path', 'dashed', { d: 'M124 62l72 56M196 62l-72 56' }],
      ['path', 'sea-3', { d: `M0 172${wave.replaceAll('-10', '-9')}V200H0z` }],
    ],
    front: [],
  },
}
