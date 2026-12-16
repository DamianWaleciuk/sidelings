import type { BoxProps, Elements, RenderElement } from 'claude-code'

import type { Act, Bubble } from '../../../types'
import type { Creature } from '../../creatures/model/creature'
import { isHungry } from '../../food/bowl'
import type { Bowl } from '../../food/bowl'
import type { Wording } from '../../words'
import { BUBBLE_LINES } from '../../text-width'
import { cutBubble, isCut } from '../bubble-layout'
import { BORDERS, TIP_ROWS } from '../styles/bubble'
import { ARROW_COLUMNS, CELL, FLOOR_LINE, FLOOR_REACH, ROWS, standingStyles } from '../styles/terminal'
import { COLOURS } from '../styles/theme'
import type { BubbleProps } from './Bubble'
import type { PetProps } from './Pet'
import { drawLamp, drawStandingPet, sizeOf } from './standing-pet'

export type BesideProps = {
  pet: Creature
  act: Act
  bubble: Bubble | null
  floatColumns: number
  floatRows: number
}

/**
 * The pet beside the message box of the desktop app. A cell taller than the box
 * is cut, so the pet floats up from a one-row cell. It stands beside the rows of
 * the box, so they count as room.
 */
export function drawBesideBox(elements: Elements['desktop'], { pet, act, bubble, floatColumns, floatRows }: BesideProps): RenderElement {
  return drawStandingPet(elements, { pet, act, bubble, room: { columns: floatColumns, rows: floatRows + ROWS.prompt - sizeOf(pet).rows } }, CELL)
}

export type OnFloorProps = BesideProps & {
  bowl: Bowl
  words: Wording
  /** The rows under the prompt's lower line, at least one. */
  footerRows: number
  isWorking: boolean
  /** How high the window is, where that is known. */
  windowRows: number | undefined
}

/**
 * The rows over the prompt's upper line that can be drawn on. `floatRows` counts
 * only those above what is stacked on the prompt, such as the notice of an update,
 * but the terminal gives as many less as that takes.
 */
export const reachOf = (floatRows: number, windowRows = 0): number => Math.max(floatRows, Math.min(ROWS.float, Math.floor(windowRows * ROWS.floatShare)))

export type PlaceProps = Pick<OnFloorProps, 'pet' | 'bubble' | 'floatColumns' | 'floatRows' | 'isWorking' | 'windowRows'>

export type Placed = { speech: BubbleProps; place: BoxProps }

/** The rows of the pet that the frame of a bubble over its head may cover, the empty one kept for a hop not counted. The arrow may cover one more. */
const MOST_COVERED = 1

/**
 * The bubble over the pet, its arrow always in one place: the row of the top of the
 * pet that shows (or lower, where three lines would not fit over that in a full
 * room), so that the bubble grows upwards from it and stands as far from the pet
 * whatever its lines. Its frame may cover the top of the pet but not its face, the
 * arrow, drawn in two characters, one row more. Like the one beside the pet, it is
 * anchored above the prompt and all that is stacked on it, so the footer does not
 * matter: it keeps its place where there is room over what is stacked, and
 * otherwise stands right over it. It never reaches over `floatRows`, coming lower
 * where it must; where the rows do not allow the arrow in its place, or only lower
 * on the pet, it is left out before any text is.
 *
 * Where the window is so low that words would be cut, or that its frame would
 * cover more of the pet than `MOST_COVERED` rows, it goes beside the pet, above all
 * that is stacked on the prompt and, as far as there are rows, above the lines of a
 * turn; unless that would cut words that fit whole over the head.
 */
export function placeBubble({ pet, bubble, floatColumns, floatRows, isWorking, windowRows }: PlaceProps): Placed | undefined {
  if (bubble === null) return undefined
  const { columns, rows } = sizeOf(pet)
  const look = { id: bubble.id, outline: pet.palette.O }

  const reach = reachOf(floatRows, windowRows)
  // What is stacked on the prompt, which the footer does not tell of, and the rows the host leaves over it.
  const stacked = reach - floatRows
  const above = cutBubble(bubble.text, { columns: floatColumns, rows: Math.min(reach + ROWS.box - ROWS.floor - ROWS.prompt, floatRows) })
  const frameRows = above ? above.lines.length + BORDERS : 0
  // The row of the arrow is the top row of the pet that shows, under the one kept for a hop, or lower where three lines would not fit
  // over it in a full room: the same place for every number of lines, so that the bubble grows upwards from it.
  const arrowAt = Math.max(0, Math.min(rows - ROWS.hop - ROWS.box, ROWS.float - (BUBBLE_LINES + BORDERS + TIP_ROWS)) - stacked)
  // The arrow takes a row of its own under the frame; where the rows do not allow it, it is left out. So it is where the bubble would
  // have to come lower than its place: the arrow would be further down the pet, where its eyes may be, and the text keeps priority.
  const hasTip = above !== undefined && arrowAt + frameRows + TIP_ROWS <= floatRows
  const tipRows = hasTip ? TIP_ROWS : 0
  // Where the window is so low that the bubble would not stand there, it comes lower, as far as it must.
  const bottom = Math.max(0, Math.min(arrowAt + TIP_ROWS - tipRows, floatRows - frameRows - tipRows))
  // The rows of the pet, from its top, that the frame covers: the head is this far over the anchor.
  const covered = Math.max(0, rows - ROWS.box + ROWS.floor - stacked - (bottom + tipRows))
  const onHead = above && {
    speech: { ...above, ...look, ...(hasTip && { tip: columns / 2 }) },
    place: { ...standingStyles.bubbleOverHead, bottom },
  }
  const isWhole = above !== undefined && !isCut(above)
  if (onHead && isWhole && covered - ROWS.hop <= MOST_COVERED) return onHead

  const beside = cutBubble(bubble.text, { columns: floatColumns - columns - ARROW_COLUMNS, rows: floatRows })
  if (beside === undefined || (onHead && isWhole && isCut(beside))) return onHead
  const lift = isWorking ? Math.max(0, Math.min(ROWS.working, floatRows - BORDERS - beside.lines.length)) : 0
  return { speech: { ...beside, ...look, tip: 'beside' }, place: { ...standingStyles.bubbleBeside, bottom: lift, right: columns } }
}

/**
 * The pet beside the prompt of the terminal, on a floor that carries the prompt's
 * lower line on, with what is in the bowl under it. All of it floats, as a cell
 * taller than the prompt is cut.
 */
export function drawOnFloor(elements: Elements['terminal'], props: OnFloorProps): RenderElement {
  const { pet, act, floatRows, bowl, words, footerRows } = props
  const { Box, Text, Client } = elements
  const { columns, rows } = sizeOf(pet)
  const playing: PetProps = { creature: pet.id, mood: act.mood, id: act.id }
  const feet = footerRows + ROWS.floor

  const placed = placeBubble(props)

  return (
    <Box {...CELL} width={columns}>
      <Box key="bowl" {...standingStyles.bowl} bottom={footerRows - 1} width={columns}>
        <Text dimColor={!isHungry(bowl)}>{`${pet.foodIcon} ${words.shortCount(bowl.tokens)}`}</Text>
      </Box>
      <Box key="floor" {...standingStyles.floor} bottom={footerRows}>
        <Text color={COLOURS.floor}>{FLOOR_LINE.repeat(columns + FLOOR_REACH)}</Text>
      </Box>
      <Box {...standingStyles.onFloor} bottom={feet}>
        <Client key="pet" module="./Pet.tsx" props={playing} width={columns} height={rows} />
      </Box>
      {drawLamp(elements, act, { columns, bottom: feet + rows, rows: floatRows + ROWS.box + footerRows - feet - rows })}
      {placed && (
        <Box {...placed.place}>
          <Client key="bubble" module="./Bubble.tsx" props={placed.speech} width={placed.speech.width + (placed.speech.tip === 'beside' ? ARROW_COLUMNS : 0)} />
        </Box>
      )}
    </Box>
  )
}
