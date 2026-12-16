import type { Act } from '../../../types'
import type { Animation, Creature, Step } from './creature'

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

/** What a creature plays for an act: each time it idles, its acts come in another order. */
export function animationOf({ animations, idles }: Creature, { mood, id }: Act): Animation {
  return (mood === 'idle' ? idles[id % idles.length] : undefined) ?? animations[mood]
}
