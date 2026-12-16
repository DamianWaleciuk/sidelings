import type { BoxProps, Elements, RenderElement } from 'claude-code'

import type { Act, Bubble } from '../../../types'
import { PET } from '../../creatures/current'
import { CELL_HEIGHT, CELL_WIDTH } from '../../creatures/model/paint'
import { LAMPS, LAMP_PALETTE } from '../../pet/lamp'
import { layoutBubble } from '../bubble-layout'
import { drawGrid } from '../grid'
import type { BubbleProps } from './Bubble'
import type { PetProps } from './Pet'

export const COLUMNS = PET.width / CELL_WIDTH
export const ROWS = PET.height / CELL_HEIGHT

export type StandingPet = {
  act: Act
  bubble: Bubble | null
  /** What there is for the bubble or the lamp, above the pet. */
  room: { columns: number; rows: number }
}

/** The pet at the foot of a box, with its lamp or bubble above it, all floating up from there. */
export function drawStandingPet(elements: Elements['terminal'] | Elements['desktop'], { act, bubble, room }: StandingPet, box: BoxProps): RenderElement {
  const { Box, Client } = elements
  const pet: PetProps = { creature: PET.id, mood: act.mood, id: act.id }

  const layout = bubble === null ? undefined : layoutBubble(bubble.text, room)
  const speech: BubbleProps | undefined =
    bubble !== null && layout !== undefined ? { ...layout, id: bubble.id, tipRight: COLUMNS / 2, outline: PET.palette.O } : undefined

  const lamp = LAMPS[act.mood]
  const lampColumns = (lamp?.[0]?.length ?? 0) / CELL_WIDTH
  const hasLampRoom = lamp !== undefined && lamp.length / CELL_HEIGHT <= room.rows

  return (
    <Box width={COLUMNS} {...box}>
      <Box position="absolute" bottom={0} left={0}>
        <Client key="pet" module="./Pet.tsx" props={pet} width={COLUMNS} height={ROWS} />
      </Box>
      {lamp && hasLampRoom && (
        <Box position="absolute" bottom={ROWS} left={(COLUMNS - lampColumns) / 2}>
          {drawGrid(elements, lamp, LAMP_PALETTE)}
        </Box>
      )}
      {speech && (
        <Box position="absolute" bottom={ROWS} right={0}>
          <Client key="bubble" module="./Bubble.tsx" props={speech} width={speech.width} />
        </Box>
      )}
    </Box>
  )
}
