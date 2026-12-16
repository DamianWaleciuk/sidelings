import type { BoxProps, Elements, RenderElement } from 'claude-code'

import type { Act, Bubble } from '../../../types'
import type { Creature } from '../../creatures/model/creature'
import { CELL_HEIGHT, CELL_WIDTH } from '../../creatures/model/paint'
import { LAMPS, LAMP_PALETTE } from '../../pet/lamp'
import { squeezeBubble } from '../bubble-layout'
import { drawGrid } from '../grid'
import { BORDERS, TIP_ROWS } from '../styles/bubble'
import { ROWS, standingStyles } from '../styles/terminal'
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

/** The lamp at bedtime, over a pet this wide whose head is at `bottom`, where there are rows for it. */
export function drawLamp(elements: Elements['terminal'] | Elements['desktop'], act: Act, { columns, bottom, rows }: { columns: number; bottom: number; rows: number }): RenderElement | undefined {
  const lamp = LAMPS[act.mood]
  if (lamp === undefined || lamp.length / CELL_HEIGHT > rows) return undefined
  const { Box } = elements
  return (
    <Box {...standingStyles.lamp} bottom={bottom} left={(columns - (lamp[0]?.length ?? 0) / CELL_WIDTH) / 2}>
      {drawGrid(elements, lamp, LAMP_PALETTE)}
    </Box>
  )
}

/** The pet at the foot of a box, with its lamp or bubble above it, all floating up from there. */
export function drawStandingPet(elements: Elements['terminal'] | Elements['desktop'], { pet, act, bubble, room }: StandingPet, box: BoxProps): RenderElement {
  const { Box, Client } = elements
  const { columns, rows } = sizeOf(pet)
  const playing: PetProps = { creature: pet.id, mood: act.mood, id: act.id }

  // Where the rows above are too few the bubble comes down: over the empty row kept for a hop, then over the top of the pet.
  const layout = bubble === null ? undefined : squeezeBubble(bubble.text, { columns: room.columns, rows: room.rows + rows - ROWS.prompt })
  const lowered = layout === undefined ? 0 : Math.max(0, layout.lines.length + BORDERS + (layout.hasTip ? TIP_ROWS : 0) - room.rows)
  const speech: BubbleProps | undefined =
    bubble !== null && layout !== undefined ? { width: layout.width, lines: layout.lines, id: bubble.id, ...(layout.hasTip && { tip: columns / 2 }), outline: pet.palette.O } : undefined

  return (
    <Box width={columns} {...box}>
      <Box {...standingStyles.pet}>
        <Client key="pet" module="./Pet.tsx" props={playing} width={columns} height={rows} />
      </Box>
      {drawLamp(elements, act, { columns, bottom: rows, rows: room.rows })}
      {speech && (
        <Box {...standingStyles.bubbleAbove} bottom={rows - lowered}>
          <Client key="bubble" module="./Bubble.tsx" props={speech} width={speech.width} />
        </Box>
      )}
    </Box>
  )
}
