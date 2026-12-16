import type { ClientModule } from 'claude-code'

import type { Act } from '../../../types'
import { animationOf, stepAt } from '../../creatures/model/animation'
import { CREATURES } from '../../creatures/catalog'
import { enlarge } from '../../creatures/model/paint'
import { drawGrid } from '../grid'
import type { UiMessage } from './messages'

const TICK_MS = 40
/** Away for less than this, the person is not greeted. */
const MISSED_AFTER_MS = 30_000

/** `scale` is how many dots wide each of its dots is drawn, one unless told. */
export type PetProps = Act & { creature: string; scale?: number }

type Playing = PetProps & { step: number }

/** Plays the pet's animation on the drawing surface itself, so no hook runs per frame. */
const Pet: ClientModule<PetProps, Playing> = ({ creature, mood: asked, id, scale = 1 }, surface) => {
  const { Box } = surface.elements
  const pet = CREATURES[creature]
  if (!pet) return <Box />

  // With nothing to do and nobody looking, it is bored.
  const mood = asked === 'idle' && !surface.isWindowFocused ? 'bored' : asked
  const playing = surface.state
  const post = (message: UiMessage) => surface.post(message)

  if (playing === undefined) {
    surface.onPointer(event => {
      if (event.type === 'down') post({ type: 'pet' })
    })

    let shown = ''
    let heldMs = 0
    let awayMs = 0
    surface.every(TICK_MS, () => {
      if (!surface.isWindowFocused) awayMs += TICK_MS
      else {
        if (awayMs >= MISSED_AFTER_MS) post({ type: 'back' })
        awayMs = 0
      }

      const now = surface.state
      if (now === undefined || surface.isMotionReduced) return

      const creatureNow = CREATURES[now.creature]
      if (!creatureNow) return

      const frame = `${now.creature}:${now.mood}:${now.id}:${now.step}`
      heldMs = frame === shown ? heldMs + TICK_MS : TICK_MS
      shown = frame
      if (heldMs >= stepAt(animationOf(creatureNow, now), now.step).ms) {
        surface.setState({ ...now, step: now.step + 1 })
      }
    })
  }

  const isCurrent = playing?.id === id && playing.mood === mood && playing.creature === creature
  if (!isCurrent) surface.setState({ creature, mood, id, step: 0 })

  const index = isCurrent && !surface.isMotionReduced ? playing.step : 0
  const { grid } = stepAt(animationOf(pet, { mood, id }), index)

  return drawGrid(surface.elements, enlarge(grid, scale), pet.palette)
}

export default Pet
