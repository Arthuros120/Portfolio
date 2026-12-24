import { smooth, TAU } from '../../core/math'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { fillRoundRect } from '../shared/shapes'

/**
 * The tones of an island for its plane: those of the far plane in front, the same ones melted into the sky of the
 * horizon once it stands in the wake (islands.ts).
 */
export interface IslandTones {
  /** The two tones of the buildings, the paler first. */
  pale: string
  shade: string
  /** The tone of the details: roofs, posts, trims. */
  detail: string
  /** The white of signs and shop windows. */
  sign: string
  coast: string
  mill: string
  /** How bright the windows get at night: dimmer in the wake. */
  lit: number
}

/** How an island stands: its tones, what it unfolds around its heart, and how deep its ground goes. */
export interface IslandPose {
  tones: IslandTones
  /** What the island unfolds of its surroundings, from 0 to 1: the land stretches first, then what stands on it. */
  unfold: number
  /** How far its ground goes under the waterline, for an island of the wake, which stands higher. */
  dig: number
}

/**
 * Draws the pieces of an island in its own box: 150 wide for its heart, 250 with its surroundings; the ground at 0,
 * everything that rises in negative (mockup v10 board). The sector drawings only say what goes where.
 */
export class IslandPen {
  readonly context: Context
  readonly view: SceneView
  readonly tones: IslandTones
  /** The length of the ground: the heart, then the surroundings as they unfold. */
  readonly length: number
  /** How far the surroundings have risen, from 0 to 1. */
  readonly reveal: number
  /** How lit the windows are, from 0 by day. */
  readonly night: number
  private readonly dig: number

  /**
   * Gets ready to draw one island.
   * @param context The canvas, at the island's foot and scale.
   * @param view The scene.
   * @param pose The island's tones and unfolding.
   */
  constructor(context: Context, view: SceneView, pose: IslandPose) {
    this.context = context
    this.view = view
    this.tones = pose.tones
    this.dig = pose.dig
    this.length = 150 + 100 * Math.min(1, pose.unfold * 2)
    this.reveal = smooth(pose.unfold * 2 - 1)
    this.night = view.simulation.darkness * pose.tones.lit
    context.lineCap = 'round'
    context.lineJoin = 'round'
  }

  /**
   * A slow swing for what moves in the wind (a flag, a palm, a crane's hook); none with reduced motion.
   * @param speed Its pace, in radians per second.
   * @param size Its amplitude.
   * @param phase Where it starts.
   * @returns The swing.
   */
  sway(speed: number, size: number, phase = 0): number {
    return this.view.reduced ? 0 : Math.sin(this.view.simulation.time * speed + phase) * size
  }

  /**
   * A filled rectangle.
   * @param colour Its colour.
   * @param x Its left.
   * @param y Its top.
   * @param width Its width.
   * @param height Its height.
   */
  box(colour: string, x: number, y: number, width: number, height: number): void {
    this.context.fillStyle = colour
    this.context.fillRect(x, y, width, height)
  }

  /**
   * A filled rectangle with rounded corners.
   * @param colour Its colour.
   * @param box Its left, top, width and height.
   * @param radius Its corners' radius, or one per corner from the top left.
   */
  roundBox(colour: string, box: [number, number, number, number], radius: number | number[]): void {
    this.context.fillStyle = colour
    fillRoundRect(this.context, box, radius)
  }

  /**
   * The upper half of an ellipse: a dome, a parasol, a tree's crown.
   * @param colour Its colour.
   * @param x Its centre.
   * @param y Its base.
   * @param radiusX Its half width.
   * @param radiusY Its height.
   */
  dome(colour: string, x: number, y: number, radiusX: number, radiusY: number): void {
    const context = this.context
    context.fillStyle = colour
    context.beginPath()
    context.ellipse(x, y, radiusX, radiusY, 0, Math.PI, TAU)
    context.closePath()
    context.fill()
  }

  /**
   * A filled polygon.
   * @param colour Its colour.
   * @param points Its corners, as x and y one after the other.
   */
  polygon(colour: string, points: number[]): void {
    this.context.fillStyle = colour
    this.trace(points)
    this.context.closePath()
    this.context.fill()
  }

  /**
   * A stroked line through points.
   * @param colour Its colour.
   * @param width Its width.
   * @param points Its points, as x and y one after the other.
   */
  polyline(colour: string, width: number, points: number[]): void {
    this.context.strokeStyle = colour
    this.context.lineWidth = width
    this.trace(points)
    this.context.stroke()
  }

  /**
   * A filled disc.
   * @param colour Its colour.
   * @param x Its centre.
   * @param y Its centre.
   * @param radius Its radius.
   */
  dot(colour: string, x: number, y: number, radius: number): void {
    const context = this.context
    context.fillStyle = colour
    context.beginPath()
    context.arc(x, y, radius, 0, TAU)
    context.fill()
  }

  /**
   * A window that lights up at night, in the accent colour of the lights.
   * @param x Its left.
   * @param y Its top.
   * @param width Its width.
   * @param height Its height.
   */
  lit(x: number, y: number, width: number, height: number): void {
    if (this.night <= 0.05) return
    this.context.globalAlpha = this.night * 0.8
    this.box(this.view.palette.lighthouseLamp, x, y, width, height)
    this.context.globalAlpha = 1
  }

  /** The ground: a tongue of land of the colour of the hills. Everything else stands on it, so it moves the origin up. */
  ground(): void {
    const context = this.context
    const end = this.length
    context.fillStyle = this.tones.coast
    context.beginPath()
    context.moveTo(-16, 8 + this.dig)
    context.lineTo(-16, 8)
    context.quadraticCurveTo(-10, -14, 6, -14)
    context.lineTo(end - 6, -14)
    context.quadraticCurveTo(end + 10, -14, end + 16, 8)
    context.lineTo(end + 16, 8 + this.dig)
    context.closePath()
    context.fill()
    context.translate(0, -14)
  }

  /**
   * Draws the surroundings of the heart, once the land has stretched: they rise from the ground as they unfold.
   * @param draw Draws them.
   */
  surroundings(draw: () => void): void {
    if (this.reveal < 0.004) return
    const context = this.context
    context.save()
    if (this.reveal < 0.996) {
      context.beginPath()
      context.rect(-40, -260, 420, 260)
      context.clip()
      context.translate(0, (1 - this.reveal) * 104)
    }
    draw()
    context.restore()
  }

  /**
   * A string of little flags along a curve.
   * @param curve Its start, its control point and its end.
   * @param flags How many flags, where the first hangs and the gap to the next, along the curve from 0 to 1.
   */
  bunting(curve: [number, number, number, number, number, number], flags: [number, number, number]): void {
    const [startX, startY, controlX, controlY, endX, endY] = curve
    const [count, first, gap] = flags
    this.context.strokeStyle = this.tones.detail
    this.context.lineWidth = 1
    this.context.beginPath()
    this.context.moveTo(startX, startY)
    this.context.quadraticCurveTo(controlX, controlY, endX, endY)
    this.context.stroke()
    for (let flag = 0; flag < count; flag++) {
      const t = first + flag * gap
      const rest = 1 - t
      const x = rest * rest * startX + 2 * t * rest * controlX + t * t * endX
      const y = rest * rest * startY + 2 * t * rest * controlY + t * t * endY
      this.polygon(flag % 2 ? this.tones.sign : this.tones.detail, [x - 2.5, y, x + 2.5, y, x, y + 5.2])
    }
  }

  /**
   * Traces a path through points.
   * @param points The points, as x and y one after the other.
   */
  private trace(points: number[]): void {
    const context = this.context
    context.beginPath()
    context.moveTo(points[0]!, points[1]!)
    for (let index = 2; index < points.length; index += 2) context.lineTo(points[index]!, points[index + 1]!)
  }
}
