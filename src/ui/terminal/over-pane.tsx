import type { Elements, RenderElement } from 'claude-code'

import type { Act, Bubble } from '../../../types'
import type { Creature } from '../../creatures/model/creature'
import { PANE_CONTENT_COLUMNS, PANE_GAP, PET_MARGIN, paneStyles, standingStyles } from '../styles/terminal'
import { drawStandingPet, sizeOf } from './standing-pet'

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
  const shownRows = Math.min(rows, scroll.bodyRows)
  const room = { columns: bodyColumns - PET_MARGIN.right, rows: shownRows - size.rows }
  const beside = { rows: shownRows, place: standingStyles.bubbleAbove, isLevel: true }
  return (
    <Box {...paneStyles.pane} width={bodyColumns} minHeight={shownRows}>
      <Box {...paneStyles.content} width={Math.max(Math.min(bodyColumns, PANE_CONTENT_COLUMNS), bodyColumns - size.columns - PET_MARGIN.right - PANE_GAP)}>
        {content}
      </Box>
      {drawStandingPet(elements, { pet, act, bubble, room, beside }, {
        ...standingStyles.overPane,
        height: size.rows,
        // Where the pane is cut, at the foot of what shows and not of the whole.
        ...(isCut ? { top: scroll.offset + Math.max(0, scroll.bodyRows - size.rows) } : { bottom: 0 }),
      })}
    </Box>
  )
}
