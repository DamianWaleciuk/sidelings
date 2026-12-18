import type { BoxProps, Elements, RenderElement } from 'claude-code'

import type { Act, Bubble, Cut } from '../../../types'
import type { Creature } from '../../creatures/model/creature'
import { isHungry } from '../../food/bowl'
import type { Bowl } from '../../food/bowl'
import type { Wording } from '../../words'
import { BUBBLE_LINES } from '../../text-width'
import { isBetterBeside } from '../bubble-layout'
import { BORDERS, TIP_ROWS } from '../styles/bubble'
import { ARROW_COLUMNS, ARROW_REACH, CELL, FLOOR_LINE, FLOOR_REACH, PET_MARGIN, ROWS, standingStyles } from '../styles/terminal'
import { COLOURS } from '../styles/theme'
import type { BubbleProps } from './Bubble'
import type { ShieldProps } from './Shield'
import { fitBetween } from './cuts'
import { drawLamp, drawPet, drawStandingPet, eyeRowOf, sizeOf, widthOf } from './standing-pet'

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
  const { rows } = sizeOf(pet)
  const beside = { rows: floatRows, place: standingStyles.bubbleBeside, isLevel: rows - ROWS.prompt - ROWS.hop >= ARROW_REACH }
  return drawStandingPet(elements, { pet, act, bubble, room: { columns: floatColumns, rows: floatRows + ROWS.prompt - rows }, beside }, CELL)
}

export type Margin = { left: number; right: number }

/** The free columns beside the pet in a cell of at most so many, none where they would leave no room for the pet itself. */
export const marginIn = (pet: Creature, maxColumns: number): Margin =>
  maxColumns < PET_MARGIN.left + sizeOf(pet).columns + PET_MARGIN.right ? { left: 0, right: 0 } : PET_MARGIN

export type OnFloorProps = BesideProps & {
  margin: Margin
  bowl: Bowl
  words: Wording
  /** The rows under the prompt's lower line, at least one. */
  footerRows: number
  /** How high the window is, where that is known. */
  windowRows: number | undefined
  /** What the terminal draws over bubbles. */
  cuts?: readonly Cut[]
}

/**
 * The rows over the prompt's upper line that can be drawn on. `floatRows` counts
 * only those above what is stacked on the prompt, such as the notice of an update,
 * but the terminal gives as many less as that takes.
 */
export const reachOf = (floatRows: number, windowRows = 0): number => Math.max(floatRows, Math.min(ROWS.float, Math.floor(windowRows * ROWS.floatShare)))

/** How far the pet is over the prompt's upper line. */
export const headOf = (pet: Creature): number => ROWS.floor + sizeOf(pet).rows - ROWS.box

export type PlaceProps = Pick<OnFloorProps, 'pet' | 'bubble' | 'floatColumns' | 'floatRows' | 'windowRows' | 'cuts'> & { margin?: Margin }

/** 0, 1 and so on, up to `last`. */
const upTo = (last: number): number[] => Array.from({ length: last + 1 }, (_, n) => n)

export type Placed = { speech: BubbleProps; place: BoxProps }

/**
 * The bubble over the pet, its arrow always in one place: the row of the top of the
 * pet that shows (or lower, where three lines would not fit over that in a full
 * room) but never lower than the row right over the eyes, so that the bubble grows
 * upwards from it and stands as far from the pet whatever its lines. A pet so tall
 * that this row is on it (Wolfit) has over its head only what fits above all of it;
 * the rest goes beside it, and only where that fits nowhere over its ears. It is anchored above the prompt and all that is stacked on it,
 * so the footer does not matter, and never reaches over `floatRows`.
 *
 * Where not all of the text fits there, it goes beside the pet if that shows more at
 * once, above all that is stacked on the prompt. It always has its arrow and never
 * cuts the text: what fits in neither place is shown page by page. It keeps clear of `cuts`: where they leave no
 * room in either place it goes as much higher as it must.
 */
export function placeBubble({ pet, bubble, floatColumns, floatRows, windowRows, cuts = [], margin = PET_MARGIN }: PlaceProps): Placed | undefined {
  if (bubble === null) return undefined
  const { columns, rows } = sizeOf(pet)
  const look = { id: bubble.id, outline: pet.accent }

  // What is stacked on the prompt, which the footer does not tell of.
  const stacked = reachOf(floatRows, windowRows) - floatRows
  // Rows over the prompt's upper line: the top of the pet that shows, and the row right over its eyes, which the arrow may come down to and no further (Wolfit).
  const top = rows - ROWS.hop - ROWS.box
  const overEyes = rows + ROWS.floor - ROWS.box - eyeRowOf(pet)
  const fullRoom = ROWS.float - (BUBBLE_LINES + BORDERS + TIP_ROWS)
  // So tall that the arrow would come down onto it (Wolfit): over the head goes only what fits above all of it, the rest beside it.
  const isTall = overEyes > fullRoom && overEyes < top
  const arrowAt = Math.max(0, (isTall ? top : Math.min(top, Math.max(fullRoom, overEyes))) - stacked)
  const overHead = { right: 0, columns: floatColumns, tipRows: TIP_ROWS, tipColumns: 0, most: floatRows }
  const petRight = margin.right + columns
  const atSide = { right: petRight, columns: floatColumns - petRight, tipRows: 0, tipColumns: ARROW_COLUMNS, most: floatRows }
  const clear = fitBetween(bubble.text, cuts, { ...overHead, bottoms: [arrowAt] })
  const over = isTall && clear?.layout.pages.length !== 1 ? fitBetween(bubble.text, cuts, { ...overHead, bottoms: [Math.max(0, overEyes - stacked)] }) : clear
  const isClear = over === clear && clear?.layout.pages.length === 1

  // The rows of the pet over what is stacked: the arrow of a bubble beside it must not point over its head.
  const highest = rows - ROWS.box + ROWS.floor - ROWS.hop - stacked - ARROW_REACH
  const beside = highest >= 0 || over === undefined ? fitBetween(bubble.text, cuts, { ...atSide, bottoms: upTo(Math.max(0, highest)) }) : undefined

  const isBeside = isTall && !isClear ? beside?.layout.pages.length === 1 || isBetterBeside(over?.layout, beside?.layout) : isBetterBeside(over?.layout, beside?.layout)
  if (isBeside && beside) {
    const { layout, bottom } = beside
    return { speech: { ...layout, ...look, tip: 'beside' }, place: { ...standingStyles.bubbleBeside, bottom, right: petRight } }
  }
  const head = over ?? fitBetween(bubble.text, cuts, { ...overHead, bottoms: upTo(floatRows).slice(Math.min(arrowAt, Math.max(0, overEyes - stacked))) })
  return head && { speech: { ...head.layout, ...look, tip: margin.right + columns / 2 }, place: { ...standingStyles.bubbleOverHead, bottom: head.bottom } }
}

/**
 * The pet beside the prompt of the terminal, on a floor that carries the prompt's
 * lower line on, with what is in the bowl under it. All of it floats, as a cell
 * taller than the prompt is cut.
 */
export function drawOnFloor(elements: Elements['terminal'], props: OnFloorProps): RenderElement {
  const { pet, act, floatColumns, floatRows, windowRows, bowl, words, footerRows, margin } = props
  const { Box, Client } = elements
  const { columns } = sizeOf(pet)
  const feet = footerRows + ROWS.floor
  const reach = reachOf(floatRows, windowRows)
  const head = headOf(pet)
  // Not anchored above what is stacked on the prompt, the pet reaches over it, and so does what is over the pet. Where that is the higher one, it cuts what is right over the head.
  const rowsOver = reach - floatRows > head ? 0 : reach - head

  const cellColumns = margin.left + columns + margin.right
  const placed = placeBubble(props)

  const groundRows = footerRows + ROWS.box
  const ground: ShieldProps = { lines: Array.from({ length: groundRows }, () => ' '.repeat(cellColumns)) }
  const bowlLine: ShieldProps = { lines: [`${pet.foodIcon} ${words.shortCount(bowl.tokens)}`], dimColor: !isHungry(bowl) }
  const floorLine: ShieldProps = { lines: [FLOOR_LINE.repeat(cellColumns + FLOOR_REACH)], color: COLOURS.floor }

  return (
    <Box {...CELL} width={cellColumns}>
      <Box {...standingStyles.lookout}>
        <Client key="lookout" module="./Lookout.tsx" props={{}} width={floatColumns} height={floatRows} />
      </Box>
      <Box {...standingStyles.ground}>
        <Client key="ground" module="./Shield.tsx" props={ground} width={cellColumns} height={groundRows} />
      </Box>
      <Box key="bowl" {...standingStyles.bowl} bottom={footerRows - 1} left={margin.left} width={columns}>
        <Client key="bowl-line" module="./Shield.tsx" props={bowlLine} width={columns} height={ROWS.bowl} />
      </Box>
      <Box key="floor" {...standingStyles.floor} bottom={footerRows}>
        <Client key="floor-line" module="./Shield.tsx" props={floorLine} width={cellColumns + FLOOR_REACH} height={ROWS.floor} />
      </Box>
      <Box {...standingStyles.onFloor} bottom={feet} left={margin.left}>
        {drawPet(elements, props, rowsOver)}
      </Box>
      {drawLamp(elements, act, { columns, left: margin.left, bottom: feet + sizeOf(pet).rows, rows: rowsOver })}
      {placed && (
        <Box {...placed.place}>
          <Client key="bubble" module="./Bubble.tsx" props={placed.speech} width={widthOf(placed.speech)} />
        </Box>
      )}
    </Box>
  )
}
