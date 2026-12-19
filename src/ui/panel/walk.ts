import { STRIDE } from '../../creatures/model/gait'
import { createIdler } from '../../creatures/model/idle'
import { stopChanceOf } from '../../creatures/model/nature'
import { createRandom } from '../../creatures/model/random'
import type { Animation, Creature, Step } from '../../creatures/model/creature'

/** Trips there and back before it all repeats: each with its own stops. */
const TRIPS = 2
/** Any number: the walk is the same each time it is drawn, so that the pet can be found on it. */
const SEED = 7
/** How far it moves at once, in dots: a pixel, as a dot takes two. */
const GLIDE = 0.5

/** The same walk with no leaps: to the place of each step it glides from the one before, for as long as that step takes. */
function glided(steps: readonly Step[]): Step[] {
  let from = steps.at(-1)?.x ?? 0
  return steps.flatMap(step => {
    const way = (step.x ?? 0) - from
    const count = Math.max(1, Math.round(Math.abs(way) / GLIDE))
    const start = from
    from += way
    return Array.from({ length: count }, (_, n) => ({ ...step, ms: step.ms / count, x: start + (way * (n + 1)) / count }))
  })
}

const walks = new WeakMap<Creature, { track: number; walk: Animation }>()

/** The walk of `createWalk`, made once for as long as the track is as wide: so it is also told by itself whether it is still the same. */
export function walkOf(creature: Creature, track: number): Animation {
  const last = walks.get(creature)
  if (last?.track === track) return last.walk
  const walk = createWalk(creature, track)
  walks.set(creature, { track, walk })
  return walk
}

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
      for (let done = 0; done < strides; done += 1) {
        const x = start + done * STRIDE * (way === 'left' ? -1 : 1)
        if (done > 0 && random() < stopChance) steps.push(...restAt(x))
        steps.push(...go(x, way))
      }
    }
  }
  return glided(steps) as [Step, ...Step[]]
}
