import type { Animation, Step } from './creature'

/** The terminal plays on ticks of this many ms, and goes to the next step only at one. */
export const TICK_MS = 40

/**
 * The animation in whole ticks, so that the terminal plays it as long as it says. Each step ends at the last
 * tick before it would have, so all of them together are less than a tick shorter, and no step gets lost.
 */
export function inTicks(animation: Animation): Animation {
  let [asked, end] = [0, 0]
  return animation.map(step => {
    const start = end
    asked += step.ms
    end = Math.max(start + TICK_MS, Math.floor(asked / TICK_MS) * TICK_MS)
    return { ...step, ms: end - start }
  }) as unknown as Animation
}

/** The step shown `ms` milliseconds into the animation, and for how long it stays from there. Past its end it loops, or is at the last step for good where it plays `isOnce`. */
export function momentAt(animation: Animation, ms: number, isOnce = false): { step: Step; leftMs: number } {
  const length = animation.reduce((sum, step) => sum + step.ms, 0)
  if (isOnce && ms >= length) return { step: animation.at(-1) ?? animation[0], leftMs: Infinity }
  let leftMs = -(ms % length)
  const step = animation.find(({ ms: long }) => (leftMs += long) > 0) ?? animation[0]
  return { step, leftMs }
}

/** The step shown `ms` milliseconds into the animation, looping past its end. */
export const stepAtTime = (animation: Animation, ms: number): Step => momentAt(animation, ms).step
