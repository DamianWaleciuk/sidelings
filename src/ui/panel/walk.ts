import { CELL_HEIGHT } from '../../creatures/model/paint'
import { EMPTY } from '../../creatures/model/creature'
import type { Animation, Creature, Step } from '../../creatures/model/creature'

/** Dots forward with each hop. */
const STRIDE = 8

/**
 * A stroll over a track `track` dots wide: from its right end to the left and
 * back, in hops, with a rest at both ends. Made of the poses of idling, so any
 * creature can do it.
 */
export function createWalk({ animations, width }: Creature, track: number): Animation {
  const { idle } = animations
  const home = Math.max(0, track - width)
  const hops = Math.floor(home / STRIDE)
  const sit = idle[0].grid
  const squashed = idle[1]?.grid ?? sit
  // The builder leaves one character row free above the pet to hop into.
  const lifted = [...sit.slice(CELL_HEIGHT), ...Array<string>(CELL_HEIGHT).fill(EMPTY.repeat(width))]

  const hop = (from: number, to: number): Step[] => [
    { grid: squashed, ms: 140, x: from },
    { grid: lifted, ms: 200, x: (from + to) / 2 },
    { grid: squashed, ms: 140, x: to },
    { grid: sit, ms: 260, x: to },
  ]
  const places = Array.from({ length: hops + 1 }, (_, index) => home - index * STRIDE)
  const stroll = (stops: readonly number[]) => stops.slice(1).flatMap((to, index) => hop(stops[index] ?? to, to))
  const restAt = (x: number): Step[] => idle.map(step => ({ ...step, x }))

  const [first, ...rest] = restAt(home)
  return [
    first ?? { grid: sit, ms: 1000, x: home },
    ...rest,
    ...stroll(places),
    ...restAt(places.at(-1) ?? home),
    ...stroll([...places].reverse()),
  ]
}
