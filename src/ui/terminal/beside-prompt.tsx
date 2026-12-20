import type { BoxProps, Elements, RenderElement } from 'claude-code'

import type { Act, Bubble, Cut } from '../../../types'
import type { Creature } from '../../creatures/model/creature'
import { isHungry } from '../../food/bowl'
import type { Bowl } from '../../food/bowl'
import type { Wording } from '../../words'
import { isBetterBeside } from '../bubble-layout'
import { TIP_ROWS } from '../styles/bubble'
import { ARROW_COLUMNS, ARROW_REACH, BOXED_SPARE, CELL, FLOOR_LINE, FLOOR_REACH, PET_MARGIN, ROWS, standingStyles } from '../styles/terminal'
import { COLOURS } from '../styles/theme'
import type { BubbleProps } from './Bubble'
import type { ShieldProps } from './Shield'
import { fitBetween } from './cuts'
import { drawLamp, drawPet, drawStandingPet, eyeRowOf, placeAround, sizeOf, widthOf } from './standing-pet'
import type { StandingPet } from './standing-pet'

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
 * the box, so they count as room. The app lets no picture stand there, and its font
 * has no braille, so the pet is made of small boxes. What is over the box, such as
 * a row of another mod, covers what floats, so a bubble over the head keeps to the
 * `maxColumns` beside it. The pet stands at their left end, next to the box, so the bubble
 * reaches out to its right; where they are too few it goes beside the pet, above all that.
 */
export function drawBesideBox(elements: Elements['desktop'], { pet, act, bubble, floatColumns, floatRows, maxColumns, isStill, petKey }: BesideProps & { maxColumns: number } & Pick<StandingPet, 'isStill' | 'petKey'>): RenderElement {
  const { rows } = sizeOf(pet)
  const beside = { rows: floatRows, place: standingStyles.bubbleBeside, isLevel: rows - ROWS.prompt - ROWS.hop >= ARROW_REACH }
  return drawStandingPet(elements, { pet, act, bubble, room: { columns: floatColumns, rows: floatRows + ROWS.prompt - rows, overColumns: maxColumns }, beside, hasNoBraille: true, isStill, petKey }, CELL)
}

/**
 * The pet in a window of the desktop app too narrow for it beside the message box: over
 * the right end of the box and of all that is stacked on it, its bubble beside it. The
 * cell has no width, so there is always room for it. Nothing where the rows are too few.
 */
export function drawOverBox(elements: Elements['desktop'], { pet, act, bubble, floatColumns, floatRows, isStill, petKey }: BesideProps & Pick<StandingPet, 'isStill' | 'petKey'>): RenderElement | undefined {
  const { Box, Client } = elements
  const { columns, rows } = sizeOf(pet)
  if (floatRows < rows) return undefined
  const placed = placeAround({
    pet,
    bubble,
    room: { columns: floatColumns, rows: 0, overColumns: 0 },
    beside: { rows: floatRows, place: standingStyles.bubbleBeside, isLevel: true },
    hasNoBraille: true,
  })
  return (
    <Box {...CELL} width={0}>
      <Box key="over-box" {...standingStyles.bubbleBeside} bottom={0} right={0}>
        {drawPet(elements, { pet, act, bubble, hasNoBraille: true, isStill, petKey }, floatRows - rows)}
      </Box>
      {placed && (
        <Box {...placed.place}>
          <Client key="bubble" module="./Bubble.tsx" props={placed.speech} width={widthOf(placed.speech) + BOXED_SPARE} />
        </Box>
      )}
    </Box>
  )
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
 * The bubble over the pet, its frame never on it. Its arrow ends right over the top of
 * the pet that shows, or where all of the text fits only then, on that row. It is anchored
 * above the prompt and all that is stacked on it, so the footer does not matter, and never
 * reaches over `floatRows`.
 *
 * What does not fit there at once goes beside the pet where that takes fewer pages, above
 * all that is stacked on the prompt, in a window of any height; where neither holds it all
 * it turns its pages over the head. It always has its arrow and never cuts the text. It
 * keeps clear of `cuts`: where they leave no room in either place it goes as much higher as it must.
 */
export function placeBubble({ pet, bubble, floatColumns, floatRows, windowRows, cuts = [], margin = PET_MARGIN }: PlaceProps): Placed | undefined {
  if (bubble === null) return undefined
  const { columns, rows } = sizeOf(pet)
  const look = { id: bubble.id, outline: pet.accent }

  // What is stacked on the prompt, which the footer does not tell of.
  const stacked = reachOf(floatRows, windowRows) - floatRows
  // Rows over the line clear of all that: the top of the pet that shows, and the row right over its eyes, which the arrow may never come under.
  const top = Math.max(0, rows - ROWS.hop - ROWS.box - stacked)
  const overEyes = Math.max(0, rows + ROWS.floor - ROWS.box - eyeRowOf(pet) - stacked)
  const overHead = { right: 0, columns: floatColumns, tipRows: TIP_ROWS, tipColumns: 0, most: floatRows }
  const petRight = margin.right + columns
  const atSide = { right: petRight, columns: floatColumns - petRight, tipRows: 0, tipColumns: ARROW_COLUMNS, most: floatRows }
  const over = fitBetween(bubble.text, cuts, { ...overHead, bottoms: [Math.max(0, rows - ROWS.box - stacked), top] })

  // The rows of the pet over what is stacked: the arrow of a bubble beside it must not point over its head.
  const highest = rows - ROWS.box + ROWS.floor - ROWS.hop - stacked - ARROW_REACH
  const beside = highest >= 0 || over === undefined ? fitBetween(bubble.text, cuts, { ...atSide, bottoms: upTo(Math.max(0, highest)) }) : undefined

  if (beside && (over === undefined || isBetterBeside(over.layout, beside.layout))) {
    const { layout, bottom } = beside
    return { speech: { ...layout, ...look, tip: 'beside' }, place: { ...standingStyles.bubbleBeside, bottom, right: petRight } }
  }
  const head = over ?? fitBetween(bubble.text, cuts, { ...overHead, bottoms: upTo(floatRows).slice(Math.min(top, overEyes)) })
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
      <Box {...standingStyles.level}>
        <Client key="level" module="./Level.tsx" props={{}} width={1} height={ROWS.level} />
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
