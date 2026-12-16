import type { BoxProps, Elements, RenderElement } from 'claude-code'

import type { Act, Bubble } from '../../../types'
import type { Creature } from '../../creatures/model/creature'
import { CELL_HEIGHT, CELL_WIDTH } from '../../creatures/model/paint'
import { LAMPS, LAMP_PALETTE } from '../../pet/lamp'
import { layoutBubble } from '../bubble-layout'
import { drawGrid } from '../grid'
import type { BubbleProps } from './Bubble'
import type { PetProps } from './Pet'

/** How much room a creature takes, in characters. */
export const sizeOf = ({ width, height }: Creature) => ({ columns: width / CELL_WIDTH, rows: height / CELL_HEIGHT })

export type StandingPet = {
  pet: Creature
  act: Act
  bubble: Bubble | null
  /** What there is for the bubble or the lamp, above the pet. */
  room: { columns: number; rows: number }
}

/** The pet at the foot of a box, with its lamp or bubble above it, all floating up from there. */
export function drawStandingPet(elements: Elements['terminal'] | Elements['desktop'], { pet, act, bubble, room }: StandingPet, box: BoxProps): RenderElement {
  const { Box, Client } = elements
  const { columns, rows } = sizeOf(pet)
  const playing: PetProps = { creature: pet.id, mood: act.mood, id: act.id }

  const layout = bubble === null ? undefined : layoutBubble(bubble.text, room)
  const speech: BubbleProps | undefined =
    bubble !== null && layout !== undefined ? { ...layout, id: bubble.id, tipRight: columns / 2, outline: pet.palette.O } : undefined

  const lamp = LAMPS[act.mood]
  const lampColumns = (lamp?.[0]?.length ?? 0) / CELL_WIDTH
  const hasLampRoom = lamp !== undefined && lamp.length / CELL_HEIGHT <= room.rows

  return (
    <Box width={columns} {...box}>
      <Box position="absolute" bottom={0} left={0}>
        <Client key="pet" module="./Pet.tsx" props={playing} width={columns} height={rows} />
      </Box>
      {lamp && hasLampRoom && (
        <Box position="absolute" bottom={rows} left={(columns - lampColumns) / 2}>
          {drawGrid(elements, lamp, LAMP_PALETTE)}
        </Box>
      )}
      {speech && (
        <Box position="absolute" bottom={rows} right={0}>
          <Client key="bubble" module="./Bubble.tsx" props={speech} width={speech.width} />
        </Box>
      )}
    </Box>
  )
}
