import type { Context } from '../../core/types/canvas'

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
  /** The buoys share one float. Education: a turret, its cap and a lamp under its roof. */
  float: 'M-20 -1 a7 7 0 0 1 7 -7 h26 a7 7 0 0 1 7 7 a7 7 0 0 1 -7 7 h-26 a7 7 0 0 1 -7 -7 Z',
  can: 'M-12.5 -8 L-9 -35.4 Q-8.5 -39 -5 -39 L5 -39 Q8.5 -39 9 -35.4 L12.5 -8 Z',
  canCap: 'M-9.43 -32 L-9 -35.4 Q-8.5 -39 -5 -39 L5 -39 Q8.5 -39 9 -35.4 L9.43 -32 Z',
  roof: 'M-5.6 -52.4 L0 -58 L5.6 -52.4 Z',
  /** Student job: a squat drum under a pennant. Internship: a cone under a lamp. */
  drum: 'M-13 -8 L-13 -30.5 Q-13 -34 -9.5 -34 L9.5 -34 Q13 -34 13 -30.5 L13 -8 Z',
  drumCap: 'M-13 -27.5 L-13 -30.5 Q-13 -34 -9.5 -34 L9.5 -34 Q13 -34 13 -30.5 L13 -27.5 Z',
  cone: 'M-13.8 -8 L-2.4 -42 Q0 -46.6 2.4 -42 L13.8 -8 Z',
  coneCap: 'M-5.75 -32 L-2.4 -42 Q0 -46.6 2.4 -42 L5.75 -32 Z',
  /** The business: a skiff, its rubbing strake and its dark keel. */
  skiff: 'M-23.5 -19.5 L24.5 -21.5 Q23.5 -8 15.5 2.5 Q13.8 4.6 11 4.6 L-15.5 4.6 Q-19.6 4.6 -20.6 0.6 Z',
  skiffCap: 'M-23.5 -19.5 L24.5 -21.5 L24.05 -17.4 L-22.9 -15.4 Z',
  skiffKeel: 'M-21.05 -2.5 L18.8 -2.5 Q17.4 0.2 15.5 2.5 Q13.8 4.6 11 4.6 L-15.5 4.6 Q-19.6 4.6 -20.6 0.6 Z',
  /** The fauna (#83), in units of the soft scale: the whale's tail, a dolphin, the seal, the cormorant, the bottle. */
  fluke: 'M-2.4 3 C-2.2 -4 -1.4 -7.6 -0.7 -9.6 C-4 -10 -8.6 -12 -11.2 -15.4 C-7.6 -16 -3 -15 0 -12.4 C3 -15 7.6 -16 11.2 -15.4 C8.6 -12 4 -10 0.7 -9.6 C1.4 -7.6 2.2 -4 2.4 3 Z',
  dolphin: 'M17 0.5 C14.5 -0.8 12.5 -1.2 11.2 -2.6 C8 -5.6 2 -6.6 -2.5 -5.6 L-4.6 -10.2 C-5.2 -7.6 -6.4 -5.8 -7.6 -4.4 C-11 -2.8 -14 -0.6 -16.2 1.8 L-20.2 -1.6 L-18.6 2.6 L-20.6 6 L-15.6 4.2 C-11 3.4 -5 4.6 0.5 4.2 L-0.6 8.2 L4 3.8 C8 3.2 12 2.4 14 1.8 C15.4 1.6 16.4 1.2 17 0.5 Z',
  seal: 'M-10 2.6 L-13.4 -1.6 L-11.2 -1.2 L-12.2 -4.2 C-9.6 -3 -7.8 -3 -5.6 -3.6 C-2 -4.8 1.6 -5 4.4 -6.6 C5.6 -8.4 7.6 -9.6 9.4 -9 C11 -8.6 11.8 -7.6 11.4 -6.8 C10.8 -6 9.6 -5.6 8.6 -5.2 C7.8 -3.6 7.6 -1 7.2 1.2 L9.8 2.6 L5.6 2.4 C2 0.2 -5 0.2 -10 2.6 Z',
  cormorant: 'M1.4 0 C2.4 -1.2 2.6 -2.4 2.4 -3.2 L6.2 -1.4 L6 -3.4 L8.4 -3 L7.8 -5.2 L10.2 -6.2 C7 -8.6 4 -9 1.6 -8.2 C1.2 -9.6 0.4 -10.6 -0.6 -11.4 C-0.4 -12.6 -1.4 -13.4 -2.6 -13.2 L-6.2 -12.4 L-2.8 -11.6 C-2.2 -10.6 -1.6 -9.6 -1.4 -8.4 C-4 -9 -7 -8.6 -10.2 -6.2 L-7.8 -5.2 L-8.4 -3 L-6 -3.4 L-6.2 -1.4 L-2.4 -3.2 C-2.6 -2.4 -2.4 -1.2 -1.4 0 Z',
  bottle: 'M-9 -4 L3.5 -4 C6 -4 7 -1.7 9.5 -1.7 L13.5 -1.7 L13.5 1.7 L9.5 1.7 C7 1.7 6 4 3.5 4 L-9 4 C-10.4 4 -11 3.2 -11 2 L-11 -2 C-11 -3.2 -10.4 -4 -9 -4 Z',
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

/**
 * Fills a polygon.
 * @param context The canvas.
 * @param points Its corners.
 */
export function fillPolygon(context: Context, points: [number, number][]): void {
  context.beginPath()
  for (const [x, y] of points) context.lineTo(x, y)
  context.closePath()
  context.fill()
}
