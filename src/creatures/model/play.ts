import type { Act, Mood } from '../../../types'
import { momentAt, stepAtTime } from './animation'
import { BURST_STILL_MS } from './burst-scene'
import type { Animation, Creature, Grid, Palette, Step } from './creature'
import { SCENES } from './scene'

/** The big scenes and the moods that clicks bring are played once and stay at their last step, as the next mood may come a little late. */
const ONCE: readonly Mood[] = [...SCENES, 'petted', 'hurt', 'grave', 'risen']

/** How an act is played, on every surface. `still` is the one picture of it for reduced motion. */
export type Play = { animation: Animation; palette: Palette; isOnce: boolean; still: Step }

/** The step of a scene at its height: the one least like the creature as it sits, which is how a scene begins. Of those where an eye shows, as the others are often a burst or water that hides who it is. */
function heightOf(scene: Animation, sitting: Grid): Step {
  const before = sitting.join('')
  const changesIn = ({ grid }: Step) => [...grid.join('')].filter((key, at) => key !== before[at]).length
  const seen = scene.filter(({ grid }) => grid.some(row => row.includes('E')))
  return (seen.length > 0 ? seen : scene).map(step => ({ step, changes: changesIn(step) })).reduce((most, one) => (one.changes > most.changes ? one : most)).step
}

/** What a creature plays for an act: each time it idles, its acts come in another order. With a burst it is the whole scene, `BURST_HEIGHT` higher than the creature. */
export function playOf(pet: Creature, { mood, id, hasBurst = false }: Act): Play {
  const isOnce = ONCE.includes(mood)
  if (hasBurst) {
    const { animation, palette } = pet.burst
    return { animation, palette, isOnce, still: stepAtTime(animation, BURST_STILL_MS) }
  }
  const { animations, idles, palette } = pet
  const animation = (mood === 'idle' ? idles[id % idles.length] : undefined) ?? animations[mood]
  return {
    animation,
    palette,
    isOnce,
    // Not looked for while a creature loads.
    get still() {
      if ((SCENES as readonly Mood[]).includes(mood)) return heightOf(animation, pet.still)
      // The grave falls from the air at first.
      return mood === 'grave' ? momentAt(animation, Infinity, true).step : animation[0]
    },
  }
}
