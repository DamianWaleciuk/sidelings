import type { Elements, RenderElement } from 'claude-code'

import type { Act, Bubble } from '../../../types'
import type { Creature } from '../../creatures/model/creature'
import { ROWS, standingStyles } from '../styles/terminal'
import { headOf, reachOf } from './beside-prompt'
import type { Margin } from './beside-prompt'
import type { SkyProps } from './Sky'
import { sizeOf } from './standing-pet'

export type OverReachProps = { pet: Creature; act: Act; bubble: Bubble | null; margin: Margin; footerRows: number; windowRows: number }

/**
 * The rows of a burst that what floats beside the prompt does not reach, in the layer under
 * the whole window. That has no limit, but shows only where the conversation is blank and
 * takes no click: good for confetti, and no place for a bubble.
 */
export function drawOverReach({ Box, Client }: Elements['terminal'], { pet, act, bubble, margin, footerRows, windowRows }: OverReachProps): RenderElement | undefined {
  const reached = reachOf(0, windowRows) - headOf(pet)
  const rows = ROWS.burst - reached
  if (act.mood !== 'petted' || act.hasBurst !== true || bubble !== null || rows <= 0) return undefined

  const { columns, rows: petRows } = sizeOf(pet)
  const sky: SkyProps = { creature: pet.id, id: act.id, rows }
  return (
    <Box {...standingStyles.sky} right={margin.right} bottom={footerRows + ROWS.floor + petRows + reached}>
      <Client key="sky" module="./Sky.tsx" props={sky} width={columns} height={rows} />
    </Box>
  )
}
