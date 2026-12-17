import { TICK_MS } from './animation'

// When what happens as an egg is opened, for all surfaces. How it looks is theirs.

/** The egg shakes and cracks. */
export const OPENING_MS = 6_400
/** How long each shadow stays that flits by: many as fast as the terminal plays, then slower and slower ones. */
export const SPIN: readonly number[] = [...Array<number>(48).fill(TICK_MS), ...Array.from({ length: 13 }, (_, k) => 55 * 1.2 ** k)]
/** The last shadow stands still, and after `TELL_MS` of that tells by its colour how many stars there are. */
export const HOLD_MS = 1_300
export const TELL_MS = 700

export const SPIN_MS = SPIN.reduce((sum, ms) => sum + ms, 0)
/** From the click on the egg until the creature is there. */
export const HATCH_MS = OPENING_MS + SPIN_MS + HOLD_MS

/** A part of it, how many ms into that part it is, and how many shadows have flitted by. */
export type HatchMoment = { part: 'opening' | 'spinning' | 'holding' | 'shown'; ms: number; spin?: number }

export function hatchAt(ms: number): HatchMoment {
  if (ms < OPENING_MS) return { part: 'opening', ms }
  const spun = ms - OPENING_MS
  let end = 0
  const spin = SPIN.findIndex(stays => (end += stays) > spun)
  if (spin >= 0) return { part: 'spinning', ms: spun, spin }
  if (ms < HATCH_MS) return { part: 'holding', ms: spun - SPIN_MS, spin: SPIN.length }
  return { part: 'shown', ms: ms - HATCH_MS }
}
