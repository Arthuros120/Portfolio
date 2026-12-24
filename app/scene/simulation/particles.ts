import { ROWS } from '../core/constants'
import { clamp } from '../core/math'
import { bigWaveHeight } from '../core/sea'
import type { SceneView } from '../core/types/view'

/** Particles alive at most: the bow, the wake and the crest of the big wave share them. */
const MAX_PARTICLES = 40

/**
 * Under way, the bow throws spray and leaves foam in its wake; the crest of the big wave throws spray too. Then every
 * particle moves on: spray falls, foam drifts with the waves.
 * @param view The scene.
 * @param seconds Time since the last frame.
 */
export function updateParticles(view: SceneView, seconds: number): void {
  const { geometry, simulation } = view
  const { boat } = simulation
  const move = simulation.move
  const unit = geometry.scale
  if (move && seconds > 0) {
    const speed = Math.abs(clamp(simulation.velocity / (geometry.boatLength * 1.4), -1, 1))
    const direction = boat.face >= 0 ? 1 : -1
    boat.wakeClock += seconds * (3 + 20 * speed)
    while (boat.wakeClock > 1 && simulation.particles.length < MAX_PARTICLES) {
      boat.wakeClock -= 1
      if (Math.random() < 0.5) {
        simulation.particles.push({ foam: false, x: simulation.boatX + direction * 47 * geometry.boatScale, y: boat.y - 3, speedX: direction * (20 + 70 * Math.random()) * unit + simulation.velocity * 0.25, speedY: -(60 + 90 * Math.random()) * (0.6 + 0.4 * unit), radius: 1.3 + 1.6 * Math.random(), life: 0, lifetime: 0.45 + 0.4 * Math.random() })
      }
      else {
        simulation.particles.push({ foam: true, x: simulation.boatX - direction * 50 * geometry.boatScale, y: 0, speedX: 0, speedY: 0, radius: 2.4 + 3 * Math.random(), life: 0, lifetime: 0.9 + 0.7 * Math.random() })
      }
    }
    if (simulation.bigWaveEased > 0.5) throwCrestSpray(view, seconds)
  }
  for (const particle of simulation.particles) {
    particle.life += seconds
    if (particle.foam) {
      particle.x += ROWS.velocities[ROWS.boat]! * geometry.softScale * seconds * 0.5
      continue
    }
    particle.speedY += 360 * seconds
    particle.x += particle.speedX * seconds
    particle.y += particle.speedY * seconds
  }
  simulation.particles = simulation.particles.filter(particle => particle.life < particle.lifetime)
}

/**
 * Spray flies from the crest of the big wave that carries the boat.
 * @param view The scene.
 * @param seconds Time since the last frame.
 */
function throwCrestSpray(view: SceneView, seconds: number): void {
  const { geometry, simulation } = view
  const height = bigWaveHeight(view)
  const direction = simulation.bigWaveDirection
  const unit = geometry.scale
  simulation.boat.crestClock += seconds * 14
  while (simulation.boat.crestClock > 1 && simulation.particles.length < MAX_PARTICLES) {
    simulation.boat.crestClock -= 1
    simulation.particles.push({
      foam: false,
      x: simulation.bigWaveX + direction * height * 0.42 + (Math.random() - 0.5) * geometry.boatLength * 0.3,
      y: geometry.rowBase[ROWS.boat]! + geometry.amplitude[ROWS.boat]! - height + 3,
      speedX: direction * (30 + 70 * Math.random()) * unit + simulation.velocity * 0.2,
      speedY: -(40 + 80 * Math.random()) * (0.6 + 0.4 * unit),
      radius: 1.3 + 1.6 * Math.random(),
      life: 0,
      lifetime: 0.4 + 0.4 * Math.random(),
    })
  }
}
