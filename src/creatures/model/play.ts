import type { Act, Mood } from '../../../types'
import { momentAt, stepAtTime } from './animation'
import { BURST_STILL_MS } from './burst-scene'
import type { Animation, Creature, Palette, Step } from './creature'
import { SCENES } from './scene'

/** The big scenes and the moods that clicks bring are played once and stay at their last step, as the next mood may come a little late. */
const ONCE: readonly Mood[] = [...SCENES, 'petted', 'hurt', 'grave', 'risen']

/** How an act is played, on every surface. `still` is the one picture of it for reduced motion. */
export type Play = { animation: Animation; palette: Palette; isOnce: boolean; still: Step }

/** What a creature plays for an act: each time it idles, its acts come in another order. With a burst it is the whole scene, `BURST_HEIGHT` higher than the creature. */
export function playOf(pet: Creature, { mood, id, hasBurst = false }: Act): Play {
  const isOnce = ONCE.includes(mood)
  if (hasBurst) {
    const { animation, palette } = pet.burst
    return { animation, palette, isOnce, still: stepAtTime(animation, BURST_STILL_MS) }
  }
  const { animations, idles, palette } = pet
  const animation = (mood === 'idle' ? idles[id % idles.length] : undefined) ?? animations[mood]
  // The grave falls from the air at first.
  return { animation, palette, isOnce, still: mood === 'grave' ? momentAt(animation, Infinity, true).step : animation[0] }
}
