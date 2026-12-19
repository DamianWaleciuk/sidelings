import { stepAtTime } from '../../creatures/model/animation'
import type { Animation, Step } from '../../creatures/model/creature'

/**
 * How often a strolling pet is to be drawn again, see `createStroll`. Not more often: each time the editor
 * asks anew for all it shows of the conversation, and a long one stutters.
 */
export const REDRAW_MS = 9_000
/** How much of the walk one picture holds: more than is needed, for a redraw that comes late. */
const AHEAD_MS = 15_000

export type Stroll = {
  /** Lets the pet walk, and answers the piece of the walk that comes next: the same one until it is time for another. */
  go: (walk: Animation, now: number) => Animation
  /** Stops the pet where it is, and answers that place in dots. */
  stop: (walk: Animation, now: number) => number
  /** In how many ms the next piece is due, where the pet walks. */
  redrawIn: (now: number) => number | undefined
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

/** How far into another walk the pet is at the same place, told from the right end, where the track stands: the time nearest to `share` of it, so that it mostly goes on the same way. */
function placeOn(walk: Animation, fromHome: number, share: number): number {
  const home = walk[0].x ?? 0
  const length = lengthOf(walk)
  let best = { off: Infinity, late: Infinity, ms: 0 }
  let ms = 0
  for (const step of walk) {
    const off = Math.abs(home - (step.x ?? 0) - fromHome)
    const late = Math.abs(ms - share * length)
    if (off < best.off || (off === best.off && late < best.late)) best = { off, late, ms }
    ms += step.ms
  }
  return best.ms
}

/**
 * Keeps where the pet is on its walk. It is drawn as a picture that plays by
 * itself and cannot be asked, so the place is told from the time since it set
 * off. The editor plays a picture from its start again when it was out of
 * sight, or the size or the theme changed, and tells nobody. So each picture
 * starts where the pet is now and is soon replaced by the next: whatever the
 * editor did, the pet is seen at most that little from where it is thought to be.
 * What else has the band drawn again meanwhile gets the same picture, as a new one
 * would begin anew in the middle of a step.
 */
export function createStroll(): Stroll {
  let walked = 0
  let on: { walk: Animation; since: number; piece: Animation } | undefined
  let last: Animation | undefined

  const halt = (now: number) => {
    if (on) walked = (walked + Math.max(0, now - on.since)) % lengthOf(on.walk)
    on = undefined
  }
  /** A panel of another width has another walk: the pet stays where it is seen. */
  const moveTo = (walk: Animation) => {
    if (last !== undefined && lengthOf(last) !== lengthOf(walk)) {
      const fromHome = (last[0].x ?? 0) - (stepAtTime(last, walked).x ?? 0)
      walked = placeOn(walk, fromHome, walked / lengthOf(last))
    }
    last = walk
  }

  return {
    go(walk, now) {
      if (on?.walk === walk && now - on.since < REDRAW_MS) return on.piece
      halt(now)
      moveTo(walk)
      on = { walk, since: now, piece: pieceAt(walk, walked) }
      return on.piece
    },
    stop(walk, now) {
      halt(now)
      moveTo(walk)
      return stepAtTime(walk, walked).x ?? 0
    },
    redrawIn: now => (on ? Math.max(0, on.since + REDRAW_MS - now) : undefined),
  }
}
