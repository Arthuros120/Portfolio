import { clamp, smooth } from '../core/math'
import type { SceneView } from '../core/types/view'

/**
 * The big wave grows while a long move needs it and falls after; it follows the boat, then passes it as it slows.
 * @param view The scene.
 * @param seconds Time since the last frame.
 */
export function updateBigWave(view: SceneView, seconds: number): void {
  const { geometry, simulation } = view
  const move = simulation.move
  if (move?.chained) {
    const share = Math.min(1, move.elapsed / move.duration)
    simulation.bigWaveX = simulation.boatX + move.direction * geometry.boatLength * (-0.8 + 1.3 * smooth((share - 0.66) / 0.34))
    simulation.bigWaveTarget = share < 0.78 ? 1 : 0
  }
  else {
    simulation.bigWaveTarget = 0
    if (!move && simulation.bigWave > 0) simulation.bigWaveX += simulation.bigWaveDirection * geometry.boatLength * 0.9 * seconds
  }
  simulation.bigWave += clamp(simulation.bigWaveTarget - simulation.bigWave, -seconds * 1.9, seconds * 2.6)
  simulation.bigWaveEased = smooth(simulation.bigWave)
}
