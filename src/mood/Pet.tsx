import type { ClientModule } from 'claude-code'

import type { Act } from '../../types'
import { stepAt } from '../creatures/model/animation'
import { CELL_WIDTH, paint } from '../creatures/model/paint'
import { CREATURES } from '../creatures/catalog'
import type { UiMessage } from '../shared/messages'

const TICK_MS = 40

export type PetProps = Act & { creature: string }

type Playing = PetProps & { step: number }

/** Plays the pet's animation on the drawing surface itself, so no hook runs per frame. */
const Pet: ClientModule<PetProps, Playing> = ({ creature, mood, id }, surface) => {
  const { Box, Text } = surface.elements
  const pet = CREATURES[creature]
  if (!pet) return <Box />

  const playing = surface.state

  if (playing === undefined) {
    surface.onPointer(event => {
      const message: UiMessage = { type: 'pet' }
      if (event.type === 'down') surface.post(message)
    })

    let shown = ''
    let heldMs = 0
    surface.every(TICK_MS, () => {
      const now = surface.state
      if (now === undefined || surface.isMotionReduced || !surface.isWindowFocused) return

      const animation = CREATURES[now.creature]?.animations[now.mood]
      if (!animation) return

      const frame = `${now.creature}:${now.mood}:${now.id}:${now.step}`
      heldMs = frame === shown ? heldMs + TICK_MS : TICK_MS
      shown = frame
      if (heldMs >= stepAt(animation, now.step).ms) {
        surface.setState({ ...now, step: now.step + 1 })
      }
    })
  }

  const isCurrent = playing?.id === id && playing.mood === mood && playing.creature === creature
  if (!isCurrent) surface.setState({ creature, mood, id, step: 0 })

  const index = isCurrent && !surface.isMotionReduced ? playing.step : 0
  const { grid } = stepAt(pet.animations[mood], index)

  return (
    <Box flexDirection="column" width={pet.width / CELL_WIDTH}>
      {paint(grid, pet.palette).map(runs => (
        <Text>
          {runs.map(({ text, color }) => (
            <Text color={color}>{text}</Text>
          ))}
        </Text>
      ))}
    </Box>
  )
}

export default Pet
