import { STRIDE } from '../../creatures/model/gait'
import { createIdler } from '../../creatures/model/idle'
import { stopChanceOf } from '../../creatures/model/nature'
import { createRandom } from '../../creatures/model/random'
import type { Animation, Creature, Step } from '../../creatures/model/creature'

/** Trips there and back before it all repeats: each with its own stops. */
const TRIPS = 2
/** Any number: the walk is the same each time it is drawn, so that the pet can be found on it. */
const SEED = 7

/**
 * A stroll over a track `track` dots wide: from its right end to the left and
 * back, in strides of the creature's own, with a rest at both ends and now and
 * then on the way.
 */
export function createWalk(creature: Creature, track: number): Animation {
  const { stride, width } = creature
  const home = Math.max(0, track - width)
  const strides = Math.floor(home / STRIDE)
  const random = createRandom(SEED)
  const stopChance = stopChanceOf(creature.nature)
  const nextAct = createIdler(creature, SEED)

  const restAt = (x: number): Step[] => nextAct().map(step => ({ ...step, x }))
  const go = (from: number, way: 'left' | 'right'): Step[] =>
    stride[way].map(step => ({ ...step, x: from + (step.x ?? 0) * (way === 'left' ? -1 : 1) }))

  const steps: Step[] = []
  for (let trip = 0; trip < TRIPS; trip += 1) {
    for (const way of ['left', 'right'] as const) {
      const start = way === 'left' ? home : home - strides * STRIDE
      steps.push(...restAt(start))
      // At the far end, once in a trip, comes its special scene.
      if (way === 'right') steps.push(...creature.animations.special.map(step => ({ ...step, x: start })))
      for (let done = 0; done < strides; done += 1) {
        const x = start + done * STRIDE * (way === 'left' ? -1 : 1)
        if (done > 0 && random() < stopChance) steps.push(...restAt(x))
        steps.push(...go(x, way))
      }
    }
  }
  return steps as [Step, ...Step[]]
}
