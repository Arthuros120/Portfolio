import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { computeGeometry } from '../../app/scene/layout'
import { toSceneStops } from '../../app/scene/stops'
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

describe('scene stops', () => {
  it('frame the visible steps, in date order, between the departure and the final port of call', () => {
    /**
     * A step of the path, with only what the stops read.
     * @param id The step's id.
     * @param start Its start date.
     * @param extra Fields to change.
     * @returns The step.
     */
    const step = (id: string, start: string, extra: Partial<Step> = {}) =>
      ({ id, kind: 'job', title: { fr: id, en: id }, start, it: false, highlight: false, hidden: false, ...extra }) as Step
    const stops = toSceneStops([step('later', '2024-01'), step('hidden', '2019-01', { hidden: true }), step('abroad', '2020-01', { place: { city: 'Miami', country: 'US' }, kind: 'internship' })])
    expect(stops.map(stop => stop.kind)).toEqual(['start', 'internship', 'job', 'call'])
    expect(stops[1]!.abroad).toBe(true)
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
