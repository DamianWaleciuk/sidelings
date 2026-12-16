import type { Elements, RenderElement } from 'claude-code'

import type { Act, Bubble } from '../../../types'
import type { Creature } from '../../creatures/model/creature'
import { drawStandingPet, sizeOf } from './standing-pet'

/** The least the prompt takes: two rules, a line of text and the footer. The pet stands beside them, so they count as room. */
const PROMPT_ROWS = 4

export type BesideProps = {
  pet: Creature
  act: Act
  bubble: Bubble | null
  floatColumns: number
  floatRows: number
}

/**
 * The pet beside the prompt of the terminal and the desktop app. A cell taller
 * than the prompt is cut, so the pet floats up from a one-row cell.
 */
export function drawBesidePrompt(elements: Elements['terminal'] | Elements['desktop'], { pet, act, bubble, floatColumns, floatRows }: BesideProps): RenderElement {
  return drawStandingPet(elements, { pet, act, bubble, room: { columns: floatColumns, rows: floatRows + PROMPT_ROWS - sizeOf(pet).rows } }, { height: 1 })
}
