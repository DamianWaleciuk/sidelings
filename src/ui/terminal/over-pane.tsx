import type { Elements, RenderElement } from 'claude-code'

import type { Act, Bubble } from '../../../types'
import type { Creature } from '../../creatures/model/creature'
import { drawStandingPet, sizeOf } from './standing-pet'

/** What the four foods of the menu take side by side: no narrower for the pet's sake, so that they stay in one row. */
const CONTENT_COLUMNS = 66

export type OverPaneProps = {
  pet: Creature
  act: Act
  bubble: Bubble | null
  bodyColumns: number
  /** The rows the pane asked for, and the part of them that shows. */
  rows: number
  scroll: { offset: number; bodyRows: number }
}

/**
 * A pane above the prompt with the pet on top of it, in its bottom right corner.
 * The terminal cuts what floats from beside the prompt at the edge of a pane, so
 * the pane has to draw the pet itself.
 */
export function drawOverPane(elements: Elements['terminal'], content: RenderElement, { pet, act, bubble, bodyColumns, rows, scroll }: OverPaneProps): RenderElement {
  const { Box } = elements
  const size = sizeOf(pet)
  const isCut = scroll.bodyRows < rows
  const room = { columns: bodyColumns, rows: Math.min(rows, scroll.bodyRows) - size.rows }
  return (
    <Box flexDirection="column" width={bodyColumns} minHeight={Math.min(rows, scroll.bodyRows)}>
      <Box flexDirection="column" width={Math.max(Math.min(bodyColumns, CONTENT_COLUMNS), bodyColumns - size.columns - 1)}>
        {content}
      </Box>
      {drawStandingPet(elements, { pet, act, bubble, room }, {
        position: 'absolute',
        right: 0,
        height: size.rows,
        // Where the pane is cut, at the foot of what shows and not of the whole.
        ...(isCut ? { top: scroll.offset + Math.max(0, scroll.bodyRows - size.rows) } : { bottom: 0 }),
      })}
    </Box>
  )
}
