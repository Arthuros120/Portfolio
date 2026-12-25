import type { StopKind } from '~/scene/core/types/stops'

const BUOY = '<rect x="4" y="17.5" width="16" height="4" rx="2"/>'
const PIER = '<rect x="2.5" y="12.2" width="19" height="2.8" rx=".9"/><path d="M6.5 15v6M12 15v6M17.5 15v6M5.5 12.2V6.6M17.5 12.2V9.8M16.2 9.8h2.6"/><rect x="3.9" y="3.4" width="3.2" height="3.2" rx=".6"/>'

/** What the glyphs inherit from their `<svg>`, as SceneGlyph.vue sets it. */
const STROKE = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"'

/**
 * The glyph of each kind of stop, as SVG bodies on a 24 x 24 view box (mockup `.gl`): a student job is the drum and its
 * pennant, a job a pier, as in the scene.
 */
export const GLYPHS: Record<StopKind, string> = {
  'start': '<rect x="2.5" y="14.2" width="13" height="2.8" rx=".9"/><path d="M6 17v4.5M12 17v4.5M9 14.2V3.4M9 3.4l7.6 2.7L9 8.8"/>',
  'education': `${BUOY}<path d="M8.2 17.5 9.6 9.5h4.8l1.4 8M10.4 9.5V6.4h3.2v3.1M9.4 6.4 12 3.5l2.6 2.9z"/>`,
  'student-job': `${BUOY}<path d="M7.5 17.5V10.2a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v7.3M12 9.2V2.8M12 2.8l4.8 1.7L12 6.2"/>`,
  'internship': `${BUOY}<path d="M7.4 17.5 11.3 8.8a.8.8 0 0 1 1.4 0l3.9 8.7M12 8.2V6.6"/><circle cx="12" cy="4.6" r="1.9"/>`,
  'job': PIER,
  'business': '<path d="M2.6 13.4h18.8c-.4 3.4-1.8 6-4.2 7.8H6.4c-2.1-1.8-3.3-4.4-3.8-7.8zM10 13.4V3M10 3h7v4.8h-7"/>',
  // The port to come is the pier drawn in dashes.
  'call': `<g stroke-dasharray="2 2.3">${PIER}</g>`,
}

/**
 * A glyph as a CSS mask, for the step list: no element in the page.
 * @param kind The kind of stop.
 * @returns The CSS image.
 */
export function glyphMask(kind: StopKind): string {
  return svgMask(GLYPHS[kind], STROKE)
}

/** What the marks of the networks inherit from their `<svg>`. */
const LUCIDE_STROKE = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'

/** The marks of the networks, from Lucide (ISC), as SVG bodies on a 24 x 24 view box. */
const NETWORKS = {
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2a2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6M2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/>',
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5c.08-1.25-.27-2.48-1-3.5c.28-1.15.28-2.35 0-3.5c0 0-1 0-3 1.5c-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5c-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  instagram: '<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8A4 4 0 0 1 16 11.37m1.5-4.87h.01"/>',
}

/**
 * The mark of a network as a CSS mask, painted by `.network-link` (main.css): no element in the page.
 * @param network The network, by its key in social.yaml.
 * @returns The CSS image.
 */
export function networkMask(network: keyof typeof NETWORKS): string {
  return svgMask(NETWORKS[network], LUCIDE_STROKE)
}
