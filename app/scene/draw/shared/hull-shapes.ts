/**
 * The sailboat's own shapes, in the units of its drawing (shapes.ts). They stand apart so that the still scene of the
 * first HTML (SceneStill.vue) shows the engine's boat without bringing the engine's other drawings to the page.
 */
export const HULL_SHAPES = {
  mainSail: 'M2 -131 L2 -43.5 L-44 -41.5 C-37 -73 -20 -108 2 -131 Z',
  jib: 'M8 -119 L56 -23 C40 -22 22 -25 9 -31 C13 -60 12 -92 8 -119 Z',
  hull: 'M-52 -17 C-30 -11 20 -11 58 -23 C52 -8 34 8 6 10 C-20 12 -42 8 -49 -4 Z',
  cabin: 'M-20 -12 L-17 -25 Q-16.5 -27 -14 -27 L15 -27 Q18.5 -27 20 -24.5 L26 -12 Z',
} as const
