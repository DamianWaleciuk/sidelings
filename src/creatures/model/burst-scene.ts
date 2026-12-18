import { BURST_HEIGHT } from '../../click-rules'
import { BURST_LENGTH_MS, createBurst } from './burst'
import { EMPTY } from './creature'
import { CELL_HEIGHT, CELL_WIDTH, SIDE_ROOM } from './paint'
import { moved } from './reactions'
import type { Animation, Creature, Grid, Palette, Step } from './creature'
import type { Burst, Move } from './reactions'

/** In the cover of a pose: nothing that is behind the pet is seen here. */
const HIDDEN = '#'
/** A gap in an outline is closed by as many dots from either side, so one of twice that lets nothing in. */
const CLOSING = 1

/** With reduced motion a burst is one picture, as of so many ms into it: the scraps are in the air, where at first there is only the flash. */
export const BURST_STILL_MS = 300

const totalOf = (steps: readonly { ms: number }[]) => steps.reduce((sum, { ms }) => sum + ms, 0)

/** How long a creature that is petted like this plays it with a burst: to the end of the longer of the two. Known without drawing it. */
export const burstMsOf = (petted: Animation): number => Math.max(BURST_LENGTH_MS, totalOf(petted))

/** What a pose hides: the characters it has dots in, as one has one colour, and all that no way leads to from the edge of its frame. */
function coverOf(pose: Grid): Grid {
  const width = pose[0]?.length ?? 0
  // With room around it, or an outline near the edge would close the way past it.
  const around = CLOSING + 1
  const [wide, high] = [width + around * 2, pose.length + around * 2]
  const isNear = (marks: readonly boolean[], x: number, y: number) => {
    for (let row = Math.max(0, y - CLOSING); row <= Math.min(high - 1, y + CLOSING); row += 1) {
      for (let column = Math.max(0, x - CLOSING); column <= Math.min(wide - 1, x + CLOSING); column += 1) if (marks[row * wide + column]) return true
    }
    return false
  }
  const spread = (marks: readonly boolean[]) => marks.map((_, at) => isNear(marks, at % wide, Math.floor(at / wide)))

  const closed = spread(Array.from({ length: wide * high }, (_, at) => (pose[Math.floor(at / wide) - around]?.[(at % wide) - around] ?? EMPTY) !== EMPTY))
  const reached = closed.map(() => false)
  const open = [0]
  while (open.length > 0) {
    const at = open.pop()!
    if (reached[at] || closed[at]) continue
    reached[at] = true
    if (at % wide > 0) open.push(at - 1)
    if (at % wide < wide - 1) open.push(at + 1)
    if (at >= wide) open.push(at - wide)
    if (at < wide * (high - 1)) open.push(at + wide)
  }
  const outside = spread(reached)

  const isTaken = (x: number, y: number) => {
    const [left, top] = [x - (x % CELL_WIDTH), y - (y % CELL_HEIGHT)]
    return pose.slice(top, top + CELL_HEIGHT).some(row => [...row.slice(left, left + CELL_WIDTH)].some(key => key !== EMPTY))
  }
  return pose.map((row, y) => [...row].map((_, x) => (outside[(y + around) * wide + x + around] && !isTaken(x, y) ? EMPTY : HIDDEN)).join(''))
}

/** Steps of both, cut wherever either of them changes; the one that ends first stays at its end. */
function inStep<A extends { ms: number }, B extends { ms: number }>(some: readonly A[], others: readonly B[]): { some: A; other: B; ms: number }[] {
  const cuts = [some, others].flatMap(steps => steps.map((_, index) => totalOf(steps.slice(0, index + 1))))
  const times = [...new Set([0, ...cuts])].sort((a, b) => a - b)
  const at = <T extends { ms: number }>(steps: readonly T[], ms: number): T => {
    let end = 0
    return steps.find(step => (end += step.ms) > ms) ?? steps.at(-1)!
  }
  return times.slice(0, -1).map((ms, index) => ({ some: at(some, ms), other: at(others, ms), ms: times[index + 1]! - ms }))
}

/** The creature in its joy with the burst behind it: that goes up over its head, and what falls is seen beside it and between its ears, never on it. */
export function createBurstScene(burst: Burst, joy: readonly [Move, ...Move[]], palette: Palette): Creature['burst'] {
  const width = joy[0].pose[0]?.length ?? 0
  // The burst may have keys of the creature in other colours, so its own get signs that nobody types.
  const keys = new Map(Object.keys(burst.palette).map((key, index) => [key, String.fromCharCode(0xe000 + index)]))

  const covers = new Map<Grid, Grid>()
  const pets = joy.map(({ pose, x = 0, lift, ms }) => {
    const cover = covers.get(pose) ?? coverOf(pose)
    covers.set(pose, cover)
    return { grid: moved(pose, x, lift), cover: moved(cover, x, lift), ms }
  })
  // Over the creature itself, as it was before its frames had room on their sides.
  const room = EMPTY.repeat(SIDE_ROOM)
  const sky = createBurst(burst, { width: width - 2 * SIDE_ROOM, height: BURST_HEIGHT + joy[0].pose.length }).map(step => ({ ...step, grid: step.grid.map(row => room + row + room) }))
  const steps = inStep(sky, pets).map(({ some: { grid: behind }, other: { grid: pet, cover }, ms }): Step => ({
    grid: behind.map((row, y) =>
      [...row].map((key, x) => {
        const dot = pet[y - BURST_HEIGHT]?.[x] ?? EMPTY
        return dot !== EMPTY || cover[y - BURST_HEIGHT]?.[x] === HIDDEN ? dot : (keys.get(key) ?? EMPTY)
      }).join(''),
    ),
    ms,
  }))
  return {
    palette: { ...palette, ...Object.fromEntries(Object.entries(burst.palette).map(([key, colour]) => [keys.get(key), colour])) },
    animation: steps as [Step, ...Step[]],
  }
}
