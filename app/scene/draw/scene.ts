import type { Context } from '../core/types/canvas'
import type { SceneView } from '../core/types/view'
import { drawBoat } from './boat/boat'
import { drawFoam, drawShade, drawSpray } from './boat/foam'
import { drawBuoyRings, drawBuoys } from './buoys/buoys'
import { drawCoastHills } from './coast/hills'
import { drawIslets } from './coast/islets'
import { drawLighthouseHead } from './coast/lighthouse'
import { drawBottle } from './fauna/bottle'
import { drawDolphins, drawLeap } from './fauna/jumps'
import { drawShoals, drawTurtle } from './fauna/underwater'
import { drawWhale } from './fauna/whale'
import { drawIslands } from './islands/islands'
import { drawPeriods } from './periods/periods'
import { drawMooring } from './ports/mooring'
import { drawPiers } from './ports/piers'
import { drawBigWave } from './sea/big-wave'
import { drawFarBoats } from './sea/far-boats'
import { drawSplashes } from './sea/splashes'
import { drawWaveRow } from './sea/waves'
import { drawGulls } from './sky/gulls'
import { drawHaze, drawSky } from './sky/sky'
import { drawDemo } from './wind/demo'
import { drawGusts } from './wind/gusts'

/**
 * Draws the scene, from the farthest plane to the nearest: the order of the calls is the depth of the picture.
 * @param context The canvas.
 * @param view The scene.
 */
export function drawScene(context: Context, view: SceneView): void {
  drawSky(context, view)
  drawIslands(context, view, true)
  drawCoastHills(context, view)
  drawIslands(context, view, false)
  drawLighthouseHead(context, view)
  drawHaze(context, view)
  drawGulls(context, view)
  drawFarBoats(context, view, 0)
  drawWaveRow(context, view, 0)
  drawSplashes(context, view, 0)
  drawFarBoats(context, view, 1)
  drawWhale(context, view, false)
  drawWaveRow(context, view, 1)
  drawWhale(context, view, true)
  drawSplashes(context, view, 1)
  drawIslets(context, view)
  drawBigWave(context, view)
  drawPiers(context, view)
  drawGusts(context, view)
  drawBoat(context, view)
  drawMooring(context, view)
  drawWaveRow(context, view, 2)
  drawShade(context, view)
  drawFoam(context, view)
  drawPeriods(context, view, false)
  drawSplashes(context, view, 2)
  drawLeap(context, view)
  drawDolphins(context, view)
  drawWaveRow(context, view, 3)
  drawBottle(context, view)
  drawSplashes(context, view, 3)
  drawBuoys(context, view)
  drawWaveRow(context, view, 4)
  drawBuoyRings(context, view)
  drawShoals(context, view)
  drawTurtle(context, view)
  drawPeriods(context, view, true)
  drawSplashes(context, view, 4)
  drawSpray(context, view)
  drawDemo(context, view)
}
