import type { Palette } from '../core/palette'
import type { Context } from '../core/types/canvas'
import type { SceneView } from '../core/types/view'

/** A picture kept on a canvas of its own, with what it was drawn for. */
interface Layer {
  /** Null until the same picture has been asked for twice. */
  picture: OffscreenCanvas | null
  palette: Palette
  width: number
  height: number
}

/** The kept picture of each canvas: it goes away with its canvas. */
const layers = new WeakMap<Context, Layer>()

/**
 * Draws a picture that seldom changes, across the top of the scene: once on a canvas of its own, then copied. A copy
 * costs about eight times less than a gradient over the same pixels (issue 227). While the light changes, each frame has
 * its own colours: the picture is then drawn directly, a copy would only add work.
 * @param context The canvas.
 * @param view The scene.
 * @param height The picture's height, from the top of the scene.
 * @param draw Draws the picture, on the scene's coordinates. It may only depend on the size and the palette.
 */
export function drawLayer(context: Context, view: SceneView, height: number, draw: (context: Context) => void): void {
  const { palette, geometry: { pixelRatio } } = view
  const width = context.canvas.width
  const pixels = Math.ceil(height * pixelRatio)
  const kept = layers.get(context)
  if (!kept || kept.palette !== palette || kept.width !== width || kept.height !== pixels) {
    layers.set(context, { picture: null, palette, width, height: pixels })
    draw(context)
    return
  }
  kept.picture ??= paintLayer(width, pixels, pixelRatio, draw)
  if (kept.picture) context.drawImage(kept.picture, 0, 0, width / pixelRatio, pixels / pixelRatio)
  else draw(context)
}

/**
 * Draws a picture on a canvas of its own.
 * @param width Its width, in pixels of the canvas.
 * @param height Its height, in pixels of the canvas.
 * @param pixelRatio The scene's resolution.
 * @param draw Draws it.
 * @returns The picture, or null where the browser has no OffscreenCanvas.
 */
function paintLayer(width: number, height: number, pixelRatio: number, draw: (context: Context) => void): OffscreenCanvas | null {
  if (typeof OffscreenCanvas === 'undefined') return null
  const picture = new OffscreenCanvas(width, height)
  // An OffscreenCanvas context has every method the drawings use.
  const context = picture.getContext('2d', { alpha: false }) as unknown as Context
  context.scale(pixelRatio, pixelRatio)
  draw(context)
  return picture
}
