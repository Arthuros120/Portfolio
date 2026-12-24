import type { Context } from '../../core/types/canvas'

/**
 * Fills a crescent along a crest: its top follows the surface, its bottom hangs under it, thickest in the middle.
 * @param context The canvas.
 * @param placeAt Place on the screen at an angle.
 * @param heightAt Height on the screen at an angle.
 * @param centre Angle of the crest.
 * @param halfWidth Half of the crescent's width, as an angle.
 * @param thickness Thickness in the middle, in pixels.
 */
export function drawCrescent(context: Context, placeAt: (theta: number) => number, heightAt: (theta: number) => number, centre: number, halfWidth: number, thickness: number): void {
  context.beginPath()
  for (let share = -1; share <= 1.001; share += 0.125) {
    const theta = centre + share * halfWidth
    context.lineTo(placeAt(theta), heightAt(theta))
  }
  for (let share = 1; share >= -1.001; share -= 0.125) {
    const theta = centre + share * halfWidth
    context.lineTo(placeAt(theta), heightAt(theta) + thickness * (1 - share * share))
  }
  context.closePath()
  context.fill()
}
