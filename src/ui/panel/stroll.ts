import { stepAtTime } from '../../creatures/model/animation'
import type { Animation } from '../../creatures/model/creature'

export type Stroll = {
  /** Lets the pet walk, and answers how far into the walk it set off, in milliseconds. */
  go: (walk: Animation, now: number) => number
  /** Stops the pet where it is, and answers that place in dots. */
  stop: (walk: Animation, now: number) => number
}

const lengthOf = (walk: Animation) => walk.reduce((sum, { ms }) => sum + ms, 0)

/**
 * Keeps where the pet is on its walk. It is drawn as a picture that plays by
 * itself and cannot be asked, so the place is told from the time since it set
 * off: close enough to stop it within a hop of where it is seen.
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
      // Another track, as after the panel was resized: set off again from here.
      if (on && lengthOf(on.walk) !== lengthOf(walk)) halt(now)
      on ??= { walk, since: now }
      return walked % lengthOf(walk)
    },
    stop(walk, now) {
      halt(now)
      return stepAtTime(walk, walked).x ?? 0
    },
  }
}
