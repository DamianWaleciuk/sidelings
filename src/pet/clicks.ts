import { BUBBLE_RANGE, FAST_MS, GRAVE_RANGE, HURT_FROM, HURT_MS } from '../click-rules'

/** What the pet does to a click: joy, joy and a bubble, hurt, or the grave. */
export type Answer = 'joy' | 'bubble' | 'hurt' | 'grave'

/** A whole number from `low` up to and including `high`; `roll` is from 0 up to 1. */
const between = ([low, high]: readonly [number, number], roll: number) => low + Math.floor(roll * (high - low + 1))

/**
 * Counts the clicks on the pet and says what each one brings. A row starts with
 * the first fast click and is counted from it. Only joy counts towards a bubble,
 * the drawn click being the bubble. After `grave` the caller calls `reset()`, and
 * counts no click until the pet has risen. A bubble due while the pet `isSpeaking` is
 * joy, and comes at the first joy after that; so does one that was drawn and could not
 * be opened, for which the caller calls `owe()`. `random` is from 0 up to 1.
 */
export function createClicks(random: () => number): { click(now: number, isSpeaking?: boolean): Answer; owe(): void; reset(): void } {
  let last: number | undefined
  let row = 0
  let hurting = false
  let joys = 0
  let bubbleAt = 0
  // Drawn at the start of every row, so the first click draws it.
  let graveAt = 0
  const reset = () => {
    last = undefined
    row = 0
    hurting = false
    joys = 0
    bubbleAt = between(BUBBLE_RANGE, random())
  }
  reset()

  return {
    click(now, isSpeaking = false) {
      // Once hurt, the row goes on for as long as `hurt` plays.
      const within = hurting ? HURT_MS : FAST_MS
      if (last !== undefined && now - last <= within) row += 1
      else {
        row = 1
        hurting = false
        graveAt = between(GRAVE_RANGE, random())
      }
      last = now
      if (row >= graveAt) return 'grave'
      if (row >= HURT_FROM) {
        hurting = true
        return 'hurt'
      }
      joys += 1
      if (joys < bubbleAt || isSpeaking) return 'joy'
      joys = 0
      bubbleAt = between(BUBBLE_RANGE, random())
      return 'bubble'
    },
    owe() {
      joys = bubbleAt
    },
    reset,
  }
}
