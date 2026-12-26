import { CROSSING_SECONDS, GUST_DELAY, ROWS } from '../core/constants'
import { computeGeometry, type Frame } from '../core/layout'
import { clamp } from '../core/math'
import { PaletteMixer, type SceneTokens } from '../core/palette'
import { toScreen } from '../core/sea'
import type { Geometry } from '../core/types/geometry'
import type { Simulation } from '../core/types/simulation'
import type { SceneStop } from '../core/types/stops'
import type { Timeline } from '../core/types/timeline'
import type { SceneMotion, SceneStatus, SceneView } from '../core/types/view'
import type { Voyage } from '../core/types/voyage'
import { drawScene } from '../draw/scene'
import { computeTimeline } from '../model/timeline'
import { raiseGust } from '../simulation/gusts'
import { isResting } from '../simulation/rest'
import { createSimulation, isCalm, updateSimulation } from '../simulation/simulation'
import { throwPebble } from '../simulation/splashes'
import { nextResolution, shouldDraw, WATCHED_DRAWS } from './pace'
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
  /**
   * Called when what follows the picture on the page has moved, up to once per frame.
   * @param motion Where it is now.
   */
  onMotion: (motion: SceneMotion) => void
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
  private motion: SceneMotion
  /** Where the people of the current stop speak, worked out once the boat is there. */
  private speakers = ''
  private goal: number
  private reduced: boolean
  private paused = false
  private visible = true
  private frame = 0
  private lastTime = 0
  private size: SceneSize | null = null
  /** The sharpest resolution this machine can follow: it only goes down, for as long as the scene lives. */
  private sharpest = Infinity
  private drawDurations: number[] = []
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
    this.timeline = computeTimeline(options.stops)
    this.abroadStops = options.stops.flatMap((stop, index) => (stop.abroad ? [index] : []))
    this.goal = options.position
    this.reduced = options.reduced
    this.status = { position: options.position, target: options.position, busy: false, portGone: options.position !== 0, boatBottom: 0, demo: false, demoX: 0, demoY: 0, used: false, speakers: '' }
    this.motion = { portShift: 0, portPresence: options.position === 0 ? 1 : 0, progress: 0 }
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
    if (!simulation || !view || !isResting(simulation)) return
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
    this.report({ target, busy: true, used: true })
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
    if (!isResting(view.simulation)) return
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
    this.report({ target: index, busy: true, used: true })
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
    if (reduced && this.simulation && !isResting(this.simulation)) this.jump(this.goal)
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
    const { width, height } = size
    if (!width || !height) return
    this.size = size
    const pixelRatio = Math.min(size.pixelRatio, this.sharpest)
    const pixels = [Math.round(width * pixelRatio), Math.round(height * pixelRatio)] as const
    if (this.canvas.width !== pixels[0] || this.canvas.height !== pixels[1]) [this.canvas.width, this.canvas.height] = pixels
    this.speakers = ''
    const old = this.geometry
    this.geometry = computeGeometry({ ...size, pixelRatio }, this.options.stops.length)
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
    this.speakers = ''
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
    if (isResting(simulation)) this.place(this.goal)
    this.update(0)
    this.paint()
  }

  /**
   * One frame of the display. The scene draws when its own pace says so, about 30 times a second at rest (Spec 04).
   * @param time The time of the frame, in milliseconds.
   */
  private tick(time: number): void {
    this.frame = 0
    if (this.destroyed || this.paused || this.reduced || !this.animated()) return
    this.frame = requestAnimationFrame(next => this.tick(next))
    const elapsed = time - this.lastTime
    if (this.lastTime && !shouldDraw(elapsed, isCalm(this.simulation!))) return
    // A slow frame still counts up to 100 ms, so a slow device keeps the crossing close to its real duration; a longer
    // gap (a tab coming back) must not make the boat jump.
    const seconds = this.lastTime ? Math.min(0.1, elapsed / 1000) : 0.016
    this.lastTime = time
    this.update(seconds)
    const start = performance.now()
    this.paint()
    this.followMachine(performance.now() - start)
  }

  /**
   * Lowers the resolution when the machine cannot draw the scene in time.
   * @param duration How long the last draw took, in milliseconds.
   */
  private followMachine(duration: number): void {
    this.drawDurations.push(duration)
    if (this.drawDurations.length < WATCHED_DRAWS) return
    const current = this.geometry!.pixelRatio
    const next = nextResolution(this.drawDurations, current)
    this.drawDurations = []
    if (next === current) return
    this.sharpest = next
    this.resize(this.size!)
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
    if (this.status.busy && isResting(view.simulation)) this.report({ busy: false })
    this.reportPage(view)
  }

  /**
   * Tells the page what its own layers need, rounded so a resting scene sends nothing.
   * @param view The scene.
   */
  private reportPage(view: SceneView): void {
    const { geometry, simulation } = view
    const left = clamp((simulation.camera - geometry.stopX[0]!) / geometry.spacing, 0, 1)
    const portPresence = Math.round(simulation.portPresence * 1000) / 1000
    this.reportMotion({
      portShift: this.reduced ? 0 : Math.round(-left * geometry.spacing * 10) / 10,
      portPresence,
      progress: Math.round(simulation.progress * 10000) / 10000,
    })
    if (this.status.busy) this.speakers = ''
    else this.speakers ||= speakersOf(view)
    this.report({
      portGone: portPresence <= 0.01,
      // The hull reaches 12 units under the waterline (draw/shared/shapes.ts).
      boatBottom: Math.round(geometry.rowBase[ROWS.boat]! + 12 * geometry.scale),
      demo: simulation.demo !== null,
      demoX: Math.round(geometry.demoX),
      demoY: Math.round(geometry.demoY),
      used: simulation.used,
      speakers: this.speakers,
    })
  }

  /**
   * Sends the motion of the page's layers, only when they have moved.
   * @param motion Where they are now.
   */
  private reportMotion(motion: SceneMotion): void {
    const { portShift, portPresence, progress } = this.motion
    if (motion.portShift === portShift && motion.portPresence === portPresence && motion.progress === progress) return
    this.motion = motion
    this.options.onMotion(motion)
  }

  /** Draws the scene, from the farthest plane to the nearest. */
  private paint(): void {
    const view = this.view()
    if (!view) return
    const context = this.context
    context.setTransform(view.geometry.pixelRatio, 0, 0, view.geometry.pixelRatio, 0, 0)
    context.globalAlpha = 1
    drawScene(context, view)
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
