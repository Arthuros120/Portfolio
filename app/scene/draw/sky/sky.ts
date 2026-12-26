import { clamp, hash, smooth, TAU } from '../../core/math'
import { withAlpha } from '../../core/palette'
import type { Context } from '../../core/types/canvas'
import type { SceneView } from '../../core/types/view'
import { lighthousePlace } from '../coast/lighthouse'
import { drawLayer } from '../layers'

/**
 * Height of the horizon and of the sky above it.
 * @param view The scene.
 * @returns The horizon's height and the sky's height.
 */
function skyBounds(view: SceneView) {
  const horizon = view.geometry.rowBase[0]! + 6
  return { horizon, height: horizon - view.geometry.top }
}

/**
 * Draws the sky: a gradient, stars at night, the beam of the lighthouse, the sun or the moon, and the clouds.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawSky(context: Context, view: SceneView): void {
  const { horizon } = skyBounds(view)
  drawLayer(context, view, horizon + 2, layer => drawAir(layer, view, horizon))
  drawStars(context, view)
  drawBeam(context, view)
  drawSunOrMoon(context, view)
  drawClouds(context, view)
}

/**
 * The sky's gradient, down to just under the horizon.
 * @param context The canvas.
 * @param view The scene.
 * @param horizon The horizon's height.
 */
function drawAir(context: Context, view: SceneView, horizon: number): void {
  const { geometry, palette } = view
  const gradient = context.createLinearGradient(0, 0, 0, horizon)
  gradient.addColorStop(0, palette.sky[0]!)
  gradient.addColorStop(0.6, palette.sky[1]!)
  gradient.addColorStop(1, palette.sky[2]!)
  context.fillStyle = gradient
  context.fillRect(0, 0, geometry.width, horizon + 2)
}

/**
 * The stars light up once night has fallen. They leave the mini-map and the column of the text free, and the name's
 * place at the departure port.
 * @param context The canvas.
 * @param view The scene.
 */
function drawStars(context: Context, view: SceneView): void {
  const { geometry, simulation, palette } = view
  const strength = clamp((simulation.night - 0.45) / 0.55, 0, 1)
  if (strength <= 0) return
  const { height } = skyBounds(view)
  context.fillStyle = palette.star
  for (let star = 0; star < 18; star++) {
    const x = hash(star * 3.1) * geometry.width
    const y = geometry.top + (0.08 + hash(star * 5.7 + 1) * 0.7) * height
    if (x > geometry.textLeft && x < geometry.textRight) continue
    const free = x < geometry.identityRight ? 1 - simulation.portPresence : 1
    if (free < 0.02) continue
    context.globalAlpha = strength * free * (0.35 + 0.45 * (0.5 + 0.5 * Math.sin(simulation.time * 0.9 + star * 2.1)))
    context.beginPath()
    context.arc(x, y, 0.9 + hash(star + 9) * 0.9, 0, TAU)
    context.fill()
  }
  context.globalAlpha = 1
}

/**
 * The beam of the lighthouse, at night only: a flat shape that sweeps slowly, with no halo. It passes behind the moon
 * and the tower, and follows the lighthouse when the home coast moves away. Still with reduced motion.
 * @param context The canvas.
 * @param view The scene.
 */
function drawBeam(context: Context, view: SceneView): void {
  const { geometry, simulation, palette } = view
  const strength = clamp((simulation.night - 0.6) / 0.4, 0, 1)
  if (strength <= 0) return
  const lighthouse = lighthousePlace(view)
  const size = geometry.softScale * lighthouse.scale
  const sweep = view.reduced ? -0.9 : Math.cos(simulation.time * 0.8)
  const length = 221 * size * Math.abs(sweep)
  if (length <= 10) return
  const direction = sweep < 0 ? -1 : 1
  const lampY = geometry.rowBase[0]! + 2 - 116.2 * size
  context.fillStyle = palette.beam
  context.globalAlpha = palette.opacity.beam * strength
  context.beginPath()
  context.moveTo(lighthouse.x, lampY)
  context.lineTo(lighthouse.x + direction * length, lampY - 3.9 * size - length * 0.12)
  context.lineTo(lighthouse.x + direction * length, lampY + 3.9 * size + length * 0.12)
  context.closePath()
  context.fill()
  context.globalAlpha = 1
}

/**
 * The sun or the moon, where neither the lighthouse nor the turbines pass. When night falls, the sun dives under the
 * horizon, then the moon rises in its place. On narrow screens the step's island rises under it: it stays above
 * the roofs.
 * @param context The canvas.
 * @param view The scene.
 */
function drawSunOrMoon(context: Context, view: SceneView): void {
  const { geometry, simulation, palette } = view
  const { horizon, height } = skyBounds(view)
  const { sunRadius: radius, sunX: x, stage } = geometry.far
  const top = geometry.top + (geometry.width < 560 ? radius + 30 : Math.max(radius + 14, height * 0.34))
  const under = horizon + radius + 8
  const low = stage && stage.side < 0 ? Math.max(top, Math.min(horizon - 4, horizon - 92 * stage.scale - radius - 6)) : horizon - 4
  const night = simulation.night
  context.fillStyle = palette.sun
  if (night < 0.5) {
    const risen = low + (top - low) * simulation.sunHeight
    drawSun(context, x, risen + (under - risen) * smooth(night * 2), radius, palette.sunRing)
    return
  }
  const risen = low + (top - low) * simulation.moonHeight
  drawMoon(context, x, under + (risen - under) * smooth(night * 2 - 1), radius)
}

/**
 * The sun, its soft glow and its ring.
 * @param context The canvas, filled with the sun's colour.
 * @param x Its centre.
 * @param y Its centre.
 * @param radius Its radius.
 * @param ring The colour of its ring.
 */
function drawSun(context: Context, x: number, y: number, radius: number, ring: string): void {
  for (const [scale, alpha] of [[2.15, 0.13], [1.5, 0.2]] as const) {
    context.globalAlpha = alpha
    context.beginPath()
    context.arc(x, y, radius * scale, 0, TAU)
    context.fill()
  }
  context.globalAlpha = 1
  context.beginPath()
  context.arc(x, y, radius, 0, TAU)
  context.fill()
  context.strokeStyle = ring
  context.lineWidth = 1.25
  context.stroke()
}

/**
 * The moon: a crescent cut out of a disc.
 * @param context The canvas, filled with the moon's colour.
 * @param x Its centre.
 * @param y Its centre.
 * @param radius The sun's radius; the moon is a little smaller.
 */
function drawMoon(context: Context, x: number, y: number, radius: number): void {
  context.save()
  context.beginPath()
  context.arc(x, y, radius * 0.82, 0, TAU)
  context.clip()
  context.beginPath()
  context.rect(x - radius, y - radius, radius * 2, radius * 2)
  context.arc(x + radius * 0.36, y - radius * 0.2, radius * 0.7, 0, TAU)
  context.fill('evenodd')
  context.restore()
}

/**
 * Clouds drift across the sky, slower than the landscape scrolls; on wide screens they fade out over the text.
 * @param context The canvas.
 * @param view The scene.
 */
function drawClouds(context: Context, view: SceneView): void {
  const { geometry, simulation, palette } = view
  const scale = geometry.softScale
  const { height } = skyBounds(view)
  const margin = 150 * scale
  const span = geometry.width + 2 * margin
  const clouds = [[88, 0.16, 5, 0.31], [58, 0.55, 8, 0.17], [112, 0.82, 3.4, 0.41]].slice(0, geometry.width < 700 ? 2 : 3)
  context.fillStyle = palette.cloud
  for (const [size, start, speed, place] of clouds) {
    const width = size! * scale
    const x = ((((start! * span + simulation.time * speed! * scale - simulation.camera * 0.08) % span) + span) % span) - margin
    const y = geometry.top + height * place!
    const textEdge = geometry.textRight + (geometry.identityRight - geometry.textRight) * simulation.portPresence
    const alpha = geometry.wide ? clamp((x - width * 0.5 - textEdge) / 70, 0, 1) : 1
    if (alpha < 0.01 || x - width > geometry.width || x + width < 0) continue
    context.globalAlpha = alpha
    drawCloud(context, x, y, width)
  }
  context.globalAlpha = 1
}

/**
 * One cloud: a flat base and two puffs.
 * @param context The canvas.
 * @param x Its centre.
 * @param y Its base.
 * @param width Its width.
 */
function drawCloud(context: Context, x: number, y: number, width: number): void {
  context.beginPath()
  if (context.roundRect) context.roundRect(x - width * 0.5, y - width * 0.2, width, width * 0.2, width * 0.1)
  else context.rect(x - width * 0.5, y - width * 0.2, width, width * 0.2)
  context.moveTo(x - width * 0.02, y - width * 0.2)
  context.arc(x - width * 0.17, y - width * 0.2, width * 0.15, 0, TAU)
  context.moveTo(x + width * 0.3, y - width * 0.22)
  context.arc(x + width * 0.1, y - width * 0.22, width * 0.2, 0, TAU)
  context.fill()
}

/**
 * A light haze on the horizon (mockup v8), which pushes the coast further away.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawHaze(context: Context, view: SceneView): void {
  const { geometry, palette } = view
  const horizon = geometry.rowBase[0]! + 8
  const height = Math.min(48, (horizon - geometry.top) * 0.3)
  const gradient = context.createLinearGradient(0, horizon - height, 0, horizon)
  gradient.addColorStop(0, withAlpha(palette.haze, 0))
  gradient.addColorStop(1, withAlpha(palette.haze, palette.opacity.haze))
  context.fillStyle = gradient
  context.fillRect(0, horizon - height, geometry.width, height)
}
