import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { layersOf } from '../../app/scene/draw/islands/islands'
import { drawWaveRow } from '../../app/scene/draw/sea/waves'
import { ROWS } from '../../app/scene/core/constants'
import { computeGeometry } from '../../app/scene/core/layout'
import { PaletteMixer } from '../../app/scene/core/palette'
import { surface } from '../../app/scene/core/sea'
import type { Context } from '../../app/scene/core/types/canvas'
import { createSimulation } from '../../app/scene/simulation/simulation'
import { mapLanes, sideStops } from '../../app/scene/model/minimap'
import { toMapEntries, toSceneStops } from '../../app/scene/model/stops'
import { computeTimeline } from '../../app/scene/model/timeline'
import type { SceneView } from '../../app/scene/core/types/view'
import type { Step } from '../../shared/content/path'

// The boat scene's engine (#80): its layout, its stops and its palette tokens (Spec 04).
describe('scene layout', () => {
  it('puts one stop every spacing, the view centred, and wide from 75rem where the text zone is empty', () => {
    const wide = computeGeometry({ width: 1280, height: 735, pixelRatio: 1, textZone: 0, minimapBottom: 0 }, 13)
    expect(wide.wide).toBe(true)
    expect(wide.focusX).toBe(640)
    expect(wide.stopX).toHaveLength(13)
    expect(wide.stopX[1]).toBeCloseTo(wide.spacing)
    expect(wide.spacing).toBeGreaterThanOrEqual(wide.boatLength * 2.05)
    const narrow = computeGeometry({ width: 390, height: 780, pixelRatio: 2, textZone: 300, minimapBottom: 0 }, 13)
    expect(narrow.wide).toBe(false)
    expect(narrow.top).toBe(300)
  })
})

/**
 * A step of the path, with only what the stops read.
 * @param id The step's id.
 * @param start Its start date.
 * @param extra Fields to change.
 * @returns The step.
 */
const step = (id: string, start: string, extra: Partial<Step> = {}) =>
  ({ id, kind: 'job', title: { fr: id, en: id }, start, it: false, highlight: false, hidden: false, ...extra }) as Step
const words = { locale: 'en', today: 'today' } as const

describe('scene stops', () => {
  it('frame the visible steps, in date order, between the departure and the final port of call', () => {
    const stops = toSceneStops([step('later', '2024-01'), step('hidden', '2019-01', { hidden: true }), step('abroad', '2020-01', { place: { city: 'Miami', country: 'US' }, kind: 'internship' })], words)
    expect(stops.map(stop => stop.kind)).toEqual(['start', 'internship', 'job', 'call'])
    expect(stops[1]!.abroad).toBe(true)
  })

  it('write the end date of a step as its line shows it', () => {
    const stops = toSceneStops([step('ended', '2020-09', { end: '2022-05' }), step('running', '2023-01', { end: 'present' }), step('milestone', '2021')], words)
    expect(stops.map(stop => stop.endLabel)).toEqual(['', '05/2022', '', 'today', ''])
    expect(stops[2]!.point).toBe(true)
  })
})

// The period lines of the steps (#88): where each line ends, its lane, and what ran alongside (Spec 04).
describe('scene timeline', () => {
  const stops = toSceneStops([
    step('school', '2020-09', { end: '2023-06', kind: 'education' }),
    step('student-job', '2021-01', { end: '2022-05', kind: 'student-job' }),
    step('internship', '2023-04', { end: '2023-06', kind: 'internship' }),
    step('job', '2023-09', { end: 'present' }),
  ], words)
  const timeline = computeTimeline(stops)

  it('ends each period where the voyage stands at its end date', () => {
    // The school ends in June 2023, between the internship (April) and the job (September).
    expect(timeline.reach[1]).toBeCloseTo(3.4)
    expect(timeline.reach[2]).toBeGreaterThan(2)
    expect(timeline.reach[2]).toBeLessThan(3)
    expect(timeline.open[4]).toBe(true)
    expect(timeline.reach[4]).toBeCloseTo(4.62)
  })

  it('puts overlapping buoy lines side by side and knows what ran alongside', () => {
    expect(timeline.lanes[1]).toBe(1)
    expect(timeline.lanes[2]).toBe(2)
    expect([...timeline.parallels[1]!]).toEqual([2, 3])
    expect(timeline.parallels[0]!.size).toBe(0)
  })
})

describe('scene palette', () => {
  it('defines every day colour for the night too', () => {
    const css = readFileSync('app/assets/css/main.css', 'utf8')
    /**
     * The scene colour tokens of one time of day.
     * @param time `day` or `night`.
     * @returns Their names, sorted.
     */
    const names = (time: string) => [...css.matchAll(new RegExp(`--scene-${time}-([a-z0-9-]+):`, 'g'))].map(match => match[1]).sort()
    expect(names('day').length).toBeGreaterThan(0)
    expect(names('night')).toEqual(names('day'))
  })
})

describe('scene islands', () => {
  const stops = toSceneStops([
    step('food', '2020-09', { end: '2022-05', scene: 'food', kind: 'student-job' }),
    step('school', '2021-09', { end: '2023-06', kind: 'education' }),
    step('grid', '2023-09', { end: 'present', scene: 'grid' }),
    step('club', '2025-01', { end: 'present', scene: 'club', kind: 'business' }),
  ], words)
  const timeline = computeTimeline(stops)
  const geometry = computeGeometry({ width: 1280, height: 735, pixelRatio: 1, textZone: 0, minimapBottom: 0 }, stops.length)
  /**
   * The islands the view shows with the boat at a stop.
   * @param index The stop.
   * @returns Each island's kind and plane.
   */
  const at = (index: number) => layersOf({ geometry, stops, timeline, simulation: { camera: geometry.stopX[index]! } } as unknown as SceneView)
    .map(layer => `${layer.island.kind}:${layer.plane}`)

  it('give education the school, and the final port its city to come', () => {
    expect(stops.map(stop => stop.island)).toEqual([null, 'food', 'school', 'grid', 'club', 'call'])
  })

  it('rise at their stop, and keep a running period in the wake', () => {
    expect(at(1)).toEqual(['food:0'])
    // The food job still runs at the school's stop: its island stays in the wake.
    expect(at(2)).toEqual(['food:1', 'school:0'])
    expect(at(4)).toEqual(['grid:1', 'club:0'])
  })
})

// The mini-map (#27, Spec 04): lanes under the names, the stops beside the one shown, the years.
describe('scene mini-map', () => {
  const path = [
    step('food', '2020-09', { end: '2022-05', scene: 'food', kind: 'student-job' }),
    step('school', '2021-09', { end: '2023-06', kind: 'education' }),
    step('grid', '2023-09', { end: 'present', scene: 'grid' }),
    step('club', '2025-01', { end: 'present', scene: 'club', kind: 'business' }),
  ]
  const stops = toSceneStops(path, words)
  const timeline = computeTimeline(stops)

  it('put overlapping periods on separate lanes, and keep running ones open', () => {
    const lanes = mapLanes(stops, timeline)
    expect(lanes.map(lane => [lane.index, lane.lane, lane.open])).toEqual([[1, 0, false], [2, 1, false], [3, 0, true], [4, 1, true]])
  })

  it('show what runs beside a stop, and every running period at the port to come', () => {
    expect([...sideStops(2, stops, timeline)]).toEqual([1])
    expect([...sideStops(5, stops, timeline)].sort()).toEqual([3, 4])
  })

  it('write each year at the stop that opens it', () => {
    const entries = toMapEntries(path, { locale: 'en', start: 'Departure', call: 'Port of call' })
    expect(entries.map(entry => entry.year)).toEqual(['', '2020', '2021', '2023', '2025', ''])
  })
})

// Each row of waves stops where the next one hides it (#227): one pixel short, and the sky would show through the sea.
describe('scene waves', () => {
  it('are filled down to under the row in front, in a gale too', () => {
    const geometry = computeGeometry({ width: 1280, height: 735, pixelRatio: 1, textZone: 0, minimapBottom: 0 }, 3)
    const simulation = createSimulation(geometry, 0, 0)
    const view = { geometry, simulation, palette: new PaletteMixer({}).at(0) } as unknown as SceneView
    for (const moment of [{ time: 3, gale: 0 }, { time: 4.7, gale: 1 }, { time: 6.1, gale: 0.5 }]) {
      Object.assign(simulation, moment)
      for (let row = 0; row < ROWS.count - 1; row++) {
        let bottom = 0
        const context = new Proxy({}, {
          get: (target, name) => (x: number, y: number) => {
            // The shape starts from its bottom left corner; what comes next is foam.
            if (name === 'moveTo') bottom ||= y
            return { addColorStop: () => {} }
          },
          set: () => true,
        }) as unknown as Context
        drawWaveRow(context, view, row)
        const troughs = Array.from({ length: 1280 }, (empty, x) => surface(view, row + 1, x))
        expect(bottom).toBeGreaterThan(Math.max(...troughs))
      }
    }
  })
})
