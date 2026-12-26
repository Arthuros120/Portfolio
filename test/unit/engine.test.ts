import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SceneStatus } from '../../app/scene/core/types/view'
import type { SceneStop } from '../../app/scene/core/types/stops'
import { SceneEngine } from '../../app/scene/engine/engine'

vi.mock('../../app/scene/draw/scene', () => ({ drawScene: () => {} }))

let pending: FrameRequestCallback | null = null

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    pending = callback
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => {
    pending = null
  })
})
afterEach(() => vi.unstubAllGlobals())

/**
 * Sails one step on a display and times it.
 * @param rate The display's frames per second.
 * @returns The crossing's length, in seconds, from the click to the arrival.
 */
function crossingAt(rate: number): number {
  const stop: SceneStop = { kind: 'start', it: false, abroad: false, months: null, point: true, label: '', endLabel: '', voices: 0, island: null }
  let status: SceneStatus | undefined
  const canvas = { width: 0, height: 0, getContext: () => ({ setTransform: () => {} }) } as unknown as OffscreenCanvas
  const engine = new SceneEngine(canvas, {
    stops: [stop, { ...stop, kind: 'job' }, { ...stop, kind: 'call' }],
    position: 0, night: false, reduced: false, coarse: false, tokens: {}, onStatus: next => (status = next), onMotion: () => {},
  })
  engine.resize({ width: 1280, height: 735, pixelRatio: 1, textZone: 0, minimapBottom: 0 })
  engine.wind(1)
  let frames = 0
  while (status?.busy && frames < rate * 10) {
    frames++
    const callback = pending
    pending = null
    callback?.(1000 + frames * 1000 / rate)
  }
  engine.destroy()
  return frames / rate
}

describe('scene engine', () => {
  it('sails one step in the same time on every display', () => {
    const reference = crossingAt(60)
    expect(reference).toBeGreaterThan(1.6)
    expect(reference).toBeLessThan(2.2)
    expect(Math.abs(crossingAt(120) - reference)).toBeLessThan(0.05)
    expect(Math.abs(crossingAt(90) - reference)).toBeLessThan(0.05)
  })
})
