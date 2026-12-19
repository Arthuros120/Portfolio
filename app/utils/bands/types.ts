/** Where the moored sailing boat sits in a band, and how it moves and leans, and the mask that tears its sails (PageBand.vue draws it with SceneBoat). */
export interface PageBandBoat {
  boat: { transform: string, motion: string, tilt: string, mask?: string }
}

/**
 * A band of an annex page (legal notice, error pages), written by scripts/page-bands.mjs from the mockup: its view box
 * and its top-level shapes, as markup, in drawing order.
 */
export interface PageBandArt {
  viewBox: string
  parts: Array<string | PageBandBoat>
}
