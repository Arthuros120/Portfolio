import type { INTEREST_ILLUSTRATIONS } from '#shared/content/sections'
import type { ArtShape } from './projectArt'

// The objects of the interest cards (Spec 08, mockup v10): one object each, drawn like the scene's sailing boat, in
// the boat's colours so they follow the theme. Each drawing is a list of shapes on the -80 -152 160 166 view box;
// the class names the token that paints it (InterestArt.vue). The sailing boat itself is app/assets/svg/boat.svg.

type InterestIllustration = typeof INTEREST_ILLUSTRATIONS[number]

const awning = [-50, -33.3, -16.7, 0, 16.7, 33.3].map((left, index): ArtShape =>
  ['path', index % 2 ? 'pin' : 'sail', { d: `M${left} -70h16.7 v14a8.3 8.3 0 0 1 -16.7 0z` }])

/** The shapes of each object; the sailing boat has none of its own. */
export const INTEREST_ART: Record<InterestIllustration, ArtShape[]> = {
  'sailboat': [],
  'boxing-glove': [
    ['rect', 'hull', { x: -32, y: -42, width: 58, height: 52, rx: 8 }],
    ['rect', 'window', { x: -32, y: -25, width: 58, height: 8 }],
    ['path', 'sail', { d: 'M-30 -40C-42 -70 -44 -108 -26 -128C-8 -148 34 -146 48 -118C58 -98 54 -80 40 -74C30 -69 26 -56 26 -40Z' }],
    ['path', 'jib', { d: 'M22 -40C40 -38 55 -50 55 -64C55 -77 45 -82 34 -76C25 -71 19 -57 22 -40Z' }],
    ['path', 'window', { d: 'M-20 -126C-9 -139 12 -141 25 -132C12 -131 -1 -126 -13 -117Z' }],
  ],
  'carabiner': [
    ['path', 'line-hull', { 'd': 'M18 -30C16 -6 -16 -2 -22 -26L-32 -110C-36 -140 26 -148 32 -116', 'stroke-width': 12, 'transform': 'rotate(-16 0 -66)' }],
    ['path', 'line-jib', { 'd': 'M31 -104L19 -42', 'stroke-width': 7, 'transform': 'rotate(-16 0 -66)' }],
    ['path', 'hull', { d: 'M27 -118l10 -2l-1.5 12l-9 1.5z', transform: 'rotate(-16 0 -66)' }],
  ],
  'shop': [
    ['rect', 'hull', { x: -56, y: 2, width: 112, height: 8, rx: 2 }],
    ['rect', 'jib', { x: -46, y: -92, width: 92, height: 94 }],
    ['rect', 'hull', { x: -52, y: -100, width: 104, height: 12, rx: 3 }],
    ['rect', 'hull', { x: -41.3, y: -137, width: 2.6, height: 37 }],
    ['path', 'sail', { d: 'M-38.7 -127V-136Q-31.8 -137 -23.8 -132.5Q-31.8 -131 -38.7 -129Z' }],
    ['rect', 'light', { x: -38, y: -46, width: 38, height: 34, rx: 2 }],
    ['rect', 'hull', { x: 12, y: -48, width: 25, height: 50, rx: 2 }],
    ['circle', 'window', { cx: 31, cy: -22, r: 2 }],
    ...awning,
  ],
  'turntable': [
    ['rect', 'jib', { x: -66, y: -128, width: 132, height: 118, rx: 10 }],
    ['circle', 'hull', { cx: -14, cy: -69, r: 48 }],
    ['circle', 'line-window', { 'cx': -14, 'cy': -69, 'r': 36, 'stroke-width': 1.8 }],
    ['circle', 'sail', { cx: -14, cy: -69, r: 15 }],
    ['circle', 'window', { cx: -14, cy: -69, r: 2.6 }],
    ['circle', 'hull', { cx: 46, cy: -110, r: 8 }],
    ['path', 'line-hull', { 'd': 'M46 -110L48 -64Q48 -52 30 -46', 'stroke-width': 4.5 }],
    ['path', 'hull', { d: 'M33 -52L24 -40L18 -45L27 -56Z' }],
    ['circle', 'hull', { cx: 48, cy: -26, r: 5 }],
    ['circle', 'light', { cx: -52, cy: -21, r: 3 }],
  ],
}
