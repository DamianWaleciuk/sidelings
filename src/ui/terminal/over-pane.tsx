import type { Elements, RenderElement } from 'claude-code'

import type { Act, Bubble } from '../../../types'
import { COLUMNS, ROWS, drawStandingPet } from './standing-pet'

/** What the four foods of the menu take side by side: no narrower for the pet's sake, so that they stay in one row. */
const CONTENT_COLUMNS = 66

export type OverPaneProps = {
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
export function drawOverPane(elements: Elements['terminal'], content: RenderElement, { act, bubble, bodyColumns, rows, scroll }: OverPaneProps): RenderElement {
  const { Box } = elements
  const isCut = scroll.bodyRows < rows
  const room = { columns: bodyColumns, rows: Math.min(rows, scroll.bodyRows) - ROWS }
  return (
    <Box flexDirection="column" width={bodyColumns} minHeight={Math.min(rows, scroll.bodyRows)}>
      <Box flexDirection="column" width={Math.max(Math.min(bodyColumns, CONTENT_COLUMNS), bodyColumns - COLUMNS - 1)}>
        {content}
      </Box>
      {drawStandingPet(elements, { act, bubble, room }, {
        position: 'absolute',
        right: 0,
        height: ROWS,
        // Where the pane is cut, at the foot of what shows and not of the whole.
        ...(isCut ? { top: scroll.offset + Math.max(0, scroll.bodyRows - ROWS) } : { bottom: 0 }),
      })}
    </Box>
  )
}
