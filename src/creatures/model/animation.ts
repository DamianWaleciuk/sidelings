import type { Animation, Step } from './creature'

/** The step shown at `index`, looping past the last one. */
export function stepAt(animation: Animation, index: number): Step {
  return animation[index % animation.length] ?? animation[0]
}

/** The step shown `ms` milliseconds into the animation, looping past its end. */
export function stepAtTime(animation: Animation, ms: number): Step {
  let left = ms % animation.reduce((sum, step) => sum + step.ms, 0)
  return (
    animation.find(step => {
      left -= step.ms
      return left < 0
    }) ?? animation[0]
  )
}
