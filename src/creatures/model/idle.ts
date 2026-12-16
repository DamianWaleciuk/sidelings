import { restOf } from './nature'
import { createRandom } from './random'
import type { Creature, IdleAct, Step } from './creature'

/** How long it just sits between two acts, in milliseconds, with ordinary energy. */
const PAUSE_MS = { min: 900, max: 3_200 }

/**
 * Hands out what an idle creature does next: an act after a pause of its own
 * length. All acts come once, in any order, before one comes again. The same
 * seed gives the same days, so a drawing made twice is the same.
 */
export function createIdler({ acts, nature }: Pick<Creature, 'acts' | 'nature'>, seed: number): () => Step[] {
  const random = createRandom(seed)
  const { grid } = acts.breathe[0]
  let left: IdleAct[] = []

  return () => {
    if (left.length === 0) left = Object.keys(acts) as IdleAct[]
    const [next = 'breathe'] = left.splice(Math.floor(random() * left.length), 1)
    const ms = Math.round((PAUSE_MS.min + random() * (PAUSE_MS.max - PAUSE_MS.min)) * restOf(nature))
    return [{ grid, ms }, ...acts[next]]
  }
}
