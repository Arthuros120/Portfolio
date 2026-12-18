/**
 * The shapes the scene draws many times, built once as Path2D (mockup scene-source). Coordinates are those of the
 * sailboat drawing: 164 units long, the waterline at 0, everything that rises in negative.
 */
const SHAPES = {
  mainSail: 'M2 -131 L2 -43.5 L-44 -41.5 C-37 -73 -20 -108 2 -131 Z',
  jib: 'M8 -119 L56 -23 C40 -22 22 -25 9 -31 C13 -60 12 -92 8 -119 Z',
  hull: 'M-52 -17 C-30 -11 20 -11 58 -23 C52 -8 34 8 6 10 C-20 12 -42 8 -49 -4 Z',
  cabin: 'M-20 -12 L-17 -25 Q-16.5 -27 -14 -27 L15 -27 Q18.5 -27 20 -24.5 L26 -12 Z',
  /** The creel boat of the far plane. */
  creelHull: 'M-50 -13 L-46 4 Q-44 9 -36 9 L30 9 Q42 8 52 -19 L36 -15 Z',
  /** The pointer of the demonstration. */
  cursor: 'M0 0 L0 16.5 L4.4 12.6 L7.3 19 L9.9 17.8 L7.1 11.6 L12.6 11.4 Z',
} as const

export type ShapeName = keyof typeof SHAPES

let built: Record<ShapeName, Path2D> | null = null

/**
 * One shape, built on first use: Path2D exists in the browser only.
 * @param name The shape.
 * @returns Its path.
 */
export function shape(name: ShapeName): Path2D {
  built ??= Object.fromEntries(Object.entries(SHAPES).map(([key, path]) => [key, new Path2D(path)])) as Record<ShapeName, Path2D>
  return built[name]
}

/**
 * Fills a rectangle with rounded corners, or a plain one where the browser cannot round them.
 * @param context The canvas.
 * @param box The rectangle: left, top, width and height.
 * @param radius The corners' radius, or one per corner from the top left.
 */
export function fillRoundRect(context: CanvasRenderingContext2D, box: [number, number, number, number], radius: number | number[]): void {
  context.beginPath()
  if (context.roundRect) context.roundRect(...box, radius)
  else context.rect(...box)
  context.fill()
}
