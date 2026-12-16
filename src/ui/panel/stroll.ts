import { stepAtTime } from '../../creatures/model/animation'
import type { Animation, Step } from '../../creatures/model/creature'

/** How often a strolling pet is to be drawn again, see `createStroll`. */
export const REDRAW_MS = 3_000
/** How much of the walk one picture holds: more than is needed, for a redraw that comes late. */
const AHEAD_MS = 10_000

export type Stroll = {
  /** Lets the pet walk, and answers the piece of the walk that comes next. */
  go: (walk: Animation, now: number) => Animation
  /** Stops the pet where it is, and answers that place in dots. */
  stop: (walk: Animation, now: number) => number
  isGoing: () => boolean
}

const lengthOf = (walk: Animation) => walk.reduce((sum, { ms }) => sum + ms, 0)

/** The piece of a walk from `ms` milliseconds into it, over its end if need be. */
export function pieceAt(walk: Animation, ms: number): Animation {
  let skip = ms % lengthOf(walk)
  let index = 0
  for (let step = walk[0]; skip >= step.ms; step = walk[index] ?? walk[0]) {
    skip -= step.ms
    index += 1
  }
  const steps: Step[] = []
  for (let left = AHEAD_MS; left > 0; index += 1) {
    const step = walk[index % walk.length] ?? walk[0]
    steps.push({ ...step, ms: step.ms - skip })
    left -= step.ms - skip
    skip = 0
  }
  return steps as [Step, ...Step[]]
}

/**
 * Keeps where the pet is on its walk. It is drawn as a picture that plays by
 * itself and cannot be asked, so the place is told from the time since it set
 * off. The editor plays a picture from its start again when it was out of
 * sight, or the size or the theme changed, and tells nobody. So each picture
 * starts where the pet is now and is soon replaced by the next: whatever the
 * editor did, the pet is seen at most that little from where it is thought to be.
 */
export function createStroll(): Stroll {
  let walked = 0
  let on: { walk: Animation; since: number } | undefined

  const halt = (now: number) => {
    if (on) walked = (walked + Math.max(0, now - on.since)) % lengthOf(on.walk)
    on = undefined
  }

  return {
    go(walk, now) {
      halt(now)
      on = { walk, since: now }
      return pieceAt(walk, walked)
    },
    stop(walk, now) {
      halt(now)
      return stepAtTime(walk, walked).x ?? 0
    },
    isGoing: () => on !== undefined,
  }
}
