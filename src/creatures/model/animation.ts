import type { Animation, Step } from './creature'

/** The step shown at `index`, looping past the last one. */
export function stepAt(animation: Animation, index: number): Step {
  return animation[index % animation.length] ?? animation[0]
}
