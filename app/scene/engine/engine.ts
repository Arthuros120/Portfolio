import { CROSSING_SECONDS, GUST_DELAY, ROWS } from '../core/constants'
import { computeGeometry, type Frame } from '../core/layout'
import { clamp } from '../core/math'
import { PaletteMixer, type SceneTokens } from '../core/palette'
import { toScreen } from '../core/sea'
import type { Geometry } from '../core/types/geometry'
import type { Simulation } from '../core/types/simulation'
import type { SceneStop } from '../core/types/stops'
import type { Timeline } from '../core/types/timeline'
import type { SceneStatus, SceneView } from '../core/types/view'
import type { Voyage } from '../core/types/voyage'
import { drawBoat } from '../draw/boat/boat'
import { drawFoam, drawShade, drawSpray } from '../draw/boat/foam'
import { drawBuoyRings, drawBuoys } from '../draw/buoys/buoys'
import { drawCoastHills } from '../draw/coast/hills'
import { drawIslets } from '../draw/coast/islets'
import { drawLighthouseHead } from '../draw/coast/lighthouse'
import { drawBottle } from '../draw/fauna/bottle'
import { drawDolphins, drawLeap } from '../draw/fauna/jumps'
import { drawShoals, drawTurtle } from '../draw/fauna/underwater'
import { drawWhale } from '../draw/fauna/whale'
import { drawIslands } from '../draw/islands/islands'
import { drawPeriods } from '../draw/periods/periods'
import { drawMooring } from '../draw/ports/mooring'
import { drawPiers } from '../draw/ports/piers'
import { drawBigWave } from '../draw/sea/big-wave'
import { drawFarBoats } from '../draw/sea/far-boats'
import { drawSplashes } from '../draw/sea/splashes'
import { drawWaveRow } from '../draw/sea/waves'
import { drawGulls } from '../draw/sky/gulls'
import { drawHaze, drawSky } from '../draw/sky/sky'
import { drawDemo } from '../draw/wind/demo'
import { drawGusts } from '../draw/wind/gusts'
import { isBuoy } from '../model/kinds'
import { computeTimeline } from '../model/timeline'
import { raiseGust } from '../simulation/gusts'
import { createSimulation, isCalm, updateSimulation } from '../simulation/simulation'
import { throwPebble } from '../simulation/splashes'
import { pickStop } from './pick'
import { speakersOf } from './speakers'

/** What the page gives the engine. */
export interface EngineOptions {
  stops: SceneStop[]
  /** The stop the boat starts at. */
  position: number
  night: boolean
  reduced: boolean
  /** A touch screen: bigger targets. */
  coarse: boolean
  /** The scene's colour tokens, read on the page. */
  tokens: SceneTokens
  /**
   * Called when the position, the target or the busy state changes.
   * @param status The new status.
   */
  onStatus: (status: SceneStatus) => void
}

/** The size of the canvas's box and what the page puts on top of it, measured by the page. */
export type SceneSize = Frame

/**
 * The boat scene on its canvas (Spec 04): one 2D canvas that only draws the picture, every piece of information
 * staying in the HTML. About 30 frames per second at rest, paused off-screen, behind a modal and in a hidden tab;
 * a still picture with reduced motion. It touches no DOM, so it runs in a worker on an OffscreenCanvas: the page's
 * SceneHost measures the box and watches visibility for it.
 */
export class SceneEngine {
  private readonly canvas: HTMLCanvasElement | OffscreenCanvas
  private readonly context: CanvasRenderingContext2D
  private readonly options: EngineOptions
  private readonly palette: PaletteMixer
  private readonly abroadStops: number[]
  private readonly coarse: boolean
  private readonly timeline: Timeline
  private geometry: Geometry | null = null
  private simulation: Simulation | null = null
  private status: SceneStatus
  private goal: number
  private reduced: boolean
  private paused = false
  private visible = true
  private frame = 0
  private lastTime = 0
  private skippedFrame = false
  private destroyed = false

  /**
   * Mounts the scene on its canvas. The first frame comes with the first resize.
   * @param canvas The canvas, or the OffscreenCanvas it handed to a worker.
   * @param options What the page gives the engine.
   */
  constructor(canvas: HTMLCanvasElement | OffscreenCanvas, options: EngineOptions) {
    this.canvas = canvas
    // The drawings are typed for the page's context; an OffscreenCanvas context has every method they use.
    this.context = canvas.getContext('2d') as CanvasRenderingContext2D
    this.options = options
    this.palette = new PaletteMixer(options.tokens)
    this.coarse = options.coarse
    this.timeline = computeTimeline(options.stops, isBuoy)
    this.abroadStops = options.stops.flatMap((stop, index) => (stop.abroad ? [index] : []))
    this.goal = options.position
    this.reduced = options.reduced
    this.status = { position: options.position, target: options.position, busy: false, portShift: 0, portPresence: options.position === 0 ? 1 : 0, boatBottom: 0, used: false, progress: 0, speakers: '' }
  }

  /**
   * A gust from behind (1) moves the boat one step forward, a headwind (-1) one step back. One interaction, one step:
   * while the boat is under way, the scene ignores more gusts.
   * @param direction 1 forward, -1 back.
   * @param at Where the visitor clicked, on the canvas: the wind lines rise there.
   */
  wind(direction: number, at?: [number, number]): void {
    const simulation = this.simulation
    const view = this.view()
    if (!simulation || !view || simulation.move || simulation.queue.length) return
    simulation.used = true
    const target = clamp(this.goal + direction, 0, this.options.stops.length - 1)
    if (!this.animated()) {
      if (target !== this.goal) this.jump(target)
      return
    }
    raiseGust(view, direction, at)
    // At either end of the voyage, the gust goes by and the boat only heels.
    if (target === this.goal) {
      simulation.boat.angleVelocity += direction * 1.1
      this.kick()
      return
    }
    this.goal = target
    simulation.queue.push({ to: target, at: simulation.time + GUST_DELAY, duration: CROSSING_SECONDS, chained: false })
    this.report({ target, busy: true })
    this.kick()
  }

  /**
   * A click in the scene: the wind rises where the visitor clicked. Behind the boat it pushes it forward, ahead of it
   * the headwind sends it back. In the water, the click also throws a pebble, even during a crossing. A click on a
   * marker sails to its stop.
   * @param x Where the click landed, in pixels from the left of the canvas.
   * @param y Its height, in pixels from the top of the canvas.
   */
  windAt(x: number, y: number): void {
    const view = this.view()
    if (!view) return
    view.simulation.used = true
    const picked = pickStop(view, x, y)
    if (picked < 0 && this.animated() && throwPebble(view, x, y)) this.kick()
    // Let a boat under way arrive; a marker clicked takes the boat there.
    if (view.simulation.move || view.simulation.queue.length) return
    if (picked >= 0 && picked !== this.goal) {
      this.goTo(picked)
      return
    }
    this.wind(x < toScreen(view, view.simulation.boatX) ? 1 : -1, [x, y])
  }

  /**
   * Sails straight to a stop, chosen on the mini-map: the boat passes every stop on the way, one gust after another,
   * carried by the big wave.
   * @param index The stop.
   */
  goTo(index: number): void {
    const simulation = this.simulation
    if (!simulation || index === this.goal) return
    simulation.used = true
    if (!this.animated()) {
      this.jump(index)
      return
    }
    const steps = Math.abs(index - this.goal)
    const chained = steps > 1
    this.goal = index
    simulation.move = null
    simulation.queue = [{ to: index, at: simulation.time + GUST_DELAY, duration: chained ? Math.min(4.6, 1.2 + steps * 0.42) : CROSSING_SECONDS, chained }]
    this.report({ target: index, busy: true })
    this.kick()
  }

  /**
   * Pauses the scene behind a modal, or resumes it.
   * @param paused True while a modal is open.
   */
  setPaused(paused: boolean): void {
    this.paused = paused
    this.kick()
  }

  /**
   * Turns reduced motion on or off: the scene becomes a still picture, step changes are instant.
   * @param reduced True for reduced motion.
   */
  setReduced(reduced: boolean): void {
    this.reduced = reduced
    if (reduced && this.simulation && (this.simulation.move || this.simulation.queue.length)) this.jump(this.goal)
    this.kick()
  }

  /**
   * Follows the theme: day scene in the light theme, night scene in the dark one.
   * @param night True for the dark theme.
   */
  setNight(night: boolean): void {
    if (!this.simulation) return
    this.simulation.nightTarget = night ? 1 : 0
    this.kick()
  }

  /**
   * The scene shows or hides: scrolled out of view, or the tab hidden. Hidden, it stops.
   * @param visible True when the visitor can see it.
   */
  setVisible(visible: boolean): void {
    this.visible = visible
    this.kick()
  }

  /**
   * Sizes the canvas and the world to the box. If only the height changed, a crossing under way goes on.
   * @param size The box, measured by the page.
   */
  resize(size: SceneSize): void {
    const { width, height, pixelRatio } = size
    if (!width || !height) return
    const pixels = [Math.round(width * pixelRatio), Math.round(height * pixelRatio)] as const
    if (this.canvas.width !== pixels[0] || this.canvas.height !== pixels[1]) [this.canvas.width, this.canvas.height] = pixels
    const old = this.geometry
    this.geometry = computeGeometry(size, this.options.stops.length)
    if (!this.simulation) this.simulation = createSimulation(this.geometry, this.goal, this.options.night ? 1 : 0)
    else if (!old || old.width !== width || old.spacing !== this.geometry.spacing) this.place(this.goal)
    // Settle the boat on the waves before the first picture.
    this.update(0)
    this.paint()
    this.kick()
  }

  /** Stops the loop. */
  destroy(): void {
    this.destroyed = true
    cancelAnimationFrame(this.frame)
  }

  /**
   * The scene's state for the drawings, once it has a size.
   * @returns The view, or null before the first resize.
   */
  private view(): SceneView | null {
    if (!this.geometry || !this.simulation) return null
    return { geometry: this.geometry, simulation: this.simulation, palette: this.palette.at(this.simulation.darkness), reduced: this.reduced, coarse: this.coarse, stops: this.options.stops, timeline: this.timeline, position: this.status.position, goal: this.goal }
  }

  /**
   * The motion runs: no reduced motion, and the scene is in view.
   * @returns True when the scene animates.
   */
  private animated(): boolean {
    return !this.reduced && this.visible
  }

  /**
   * Puts the boat at a stop at once, with no crossing.
   * @param index The stop.
   */
  private place(index: number): void {
    const simulation = this.simulation!
    simulation.move = null
    simulation.queue = []
    simulation.boatX = simulation.camera = this.geometry!.stopX[index]!
    simulation.bigWave = simulation.bigWaveEased = 0
    // The whale keeps her place in the world: a jump or a new width would leave her stranded.
    simulation.whale = null
    simulation.boat.face = simulation.boat.faceTarget = 1
  }

  /**
   * Moves to a stop instantly: reduced motion, or the scene is out of view.
   * @param index The stop.
   */
  private jump(index: number): void {
    this.goal = index
    this.place(index)
    this.simulation!.reached[index] = this.simulation!.time
    this.report({ position: index, target: index, busy: false })
    this.paint()
    this.kick()
  }

  /** Starts the loop if the scene should move, or draws one still picture with reduced motion. */
  private kick(): void {
    if (this.destroyed || !this.simulation) return
    if (this.reduced) {
      this.settle()
      return
    }
    if (this.frame || this.paused || !this.animated()) return
    this.lastTime = 0
    this.frame = requestAnimationFrame(time => this.tick(time))
  }

  /** Reduced motion: the boat rests at its stop and the scene is drawn once. */
  private settle(): void {
    cancelAnimationFrame(this.frame)
    this.frame = 0
    const simulation = this.simulation!
    simulation.night = simulation.nightTarget
    if (!simulation.move && !simulation.queue.length) this.place(this.goal)
    this.update(0)
    this.paint()
  }

  /**
   * One frame of the loop. At rest it draws every other frame.
   * @param time The time of the frame, in milliseconds.
   */
  private tick(time: number): void {
    this.frame = 0
    if (this.destroyed || this.paused || this.reduced || !this.animated()) return
    this.skippedFrame = !this.skippedFrame
    if (!(isCalm(this.simulation!) && this.skippedFrame && this.lastTime)) {
      // A slow frame still counts up to 100 ms, so a slow device keeps the crossing close to its real duration; a longer
      // gap (a tab coming back) must not make the boat jump.
      const seconds = this.lastTime ? Math.min(0.1, (time - this.lastTime) / 1000) : 0.016
      this.lastTime = time
      this.update(seconds)
      this.paint()
    }
    this.frame = requestAnimationFrame(next => this.tick(next))
  }

  /**
   * Advances the simulation and tells the page what changed.
   * @param seconds Time since the last frame.
   */
  private update(seconds: number): void {
    const view = this.view()
    if (!view) return
    const voyage: Voyage = {
      goal: this.goal,
      reduced: this.reduced,
      abroadStops: this.abroadStops,
      stops: this.options.stops,
      onReach: index => this.report({ position: index }),
    }
    updateSimulation(view, seconds, voyage)
    if (this.status.busy && !view.simulation.move && !view.simulation.queue.length) this.report({ busy: false })
    this.reportPort(view)
  }

  /**
   * Tells the page where the departure port's layer is, rounded so a resting scene sends nothing.
   * @param view The scene.
   */
  private reportPort(view: SceneView): void {
    const { geometry, simulation } = view
    const left = clamp((simulation.camera - geometry.stopX[0]!) / geometry.spacing, 0, 1)
    this.report({
      portShift: this.reduced ? 0 : Math.round(-left * geometry.spacing * 10) / 10,
      portPresence: Math.round(simulation.portPresence * 1000) / 1000,
      // The hull reaches 12 units under the waterline (shapes.ts).
      boatBottom: Math.round(geometry.rowBase[ROWS.boat]! + 12 * geometry.scale),
      used: simulation.used,
      progress: Math.round(simulation.progress * 10000) / 10000,
      speakers: speakersOf(view, this.status.busy),
    })
  }

  /** Draws the scene, from the farthest plane to the nearest. */
  private paint(): void {
    const view = this.view()
    if (!view) return
    const context = this.context
    context.setTransform(view.geometry.pixelRatio, 0, 0, view.geometry.pixelRatio, 0, 0)
    context.globalAlpha = 1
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

  /**
   * Updates the status and tells the page, only when something changed.
   * @param patch What changed.
   */
  private report(patch: Partial<SceneStatus>): void {
    const next = { ...this.status, ...patch }
    if ((Object.keys(next) as (keyof SceneStatus)[]).every(key => next[key] === this.status[key])) return
    this.status = next
    this.options.onStatus(next)
  }
}
