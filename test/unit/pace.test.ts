import { describe, expect, it } from 'vitest'
import { nextResolution, shouldDraw } from '../../app/scene/engine/pace'

/**
 * Draws one second of the scene on a display.
 * @param rate The display's frames per second.
 * @param calm Whether the scene is at rest.
 * @returns The number of draws.
 */
function drawsPerSecond(rate: number, calm: boolean): number {
  let draws = 0
  let last = 0
  for (let frame = 1; frame <= rate; frame++) {
    // Real displays come a little early or late.
    const time = frame * 1000 / rate + (frame % 2 ? 0.4 : -0.4)
    if (!shouldDraw(time - last, calm)) continue
    draws++
    last = time
  }
  return draws
}

// The pace of the scene (issue 226, Spec 04): by the clock, not by the frames of the display.
describe('scene pace', () => {
  it.each([60, 90, 120])('draws 30 frames per second at rest at %i Hz', (rate) => {
    expect(drawsPerSecond(rate, true)).toBe(30)
  })

  it('draws 60 frames per second at most under way', () => {
    expect(drawsPerSecond(60, false)).toBe(60)
    expect(drawsPerSecond(120, false)).toBe(60)
    // Every other frame: a steady 45, where 60 would mean uneven steps.
    expect(drawsPerSecond(90, false)).toBe(45)
  })
})

describe('scene resolution', () => {
  const slow = Array<number>(60).fill(13)

  it('goes down one step when the machine cannot follow, never up again', () => {
    expect(nextResolution(slow, 2)).toBe(1.5)
    expect(nextResolution(slow, 1.5)).toBe(1)
    expect(nextResolution(slow, 1)).toBe(1)
    expect(nextResolution(Array<number>(60).fill(1), 1.5)).toBe(1.5)
  })

  it('ignores a few slow draws, and waits for sixty of them', () => {
    expect(nextResolution([...Array<number>(40).fill(5), ...Array<number>(20).fill(80)], 2)).toBe(2)
    expect(nextResolution(slow.slice(1), 2)).toBe(2)
  })
})
