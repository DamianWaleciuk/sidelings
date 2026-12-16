import type { Elements, RenderElement } from 'claude-code'

import type { Act, Bubble } from '../../../types'
import type { Creature } from '../../creatures/model/creature'
import { isHungry } from '../../food/bowl'
import type { Bowl } from '../../food/bowl'
import type { Wording } from '../../words'
import { cutBubble } from '../bubble-layout'
import { BORDERS } from '../styles/bubble'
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
}

/**
 * The pet beside the prompt of the terminal, on a floor that carries the prompt's
 * lower line on, with what is in the bowl under it. Standing there it leaves no
 * rows for a bubble over it, so that one is on its left, above the prompt and all
 * that is stacked on it. All of it floats, as a cell taller than the prompt is cut.
 */
export function drawOnFloor(elements: Elements['terminal'], { pet, act, bubble, floatColumns, floatRows, bowl, words, footerRows, isWorking }: OnFloorProps): RenderElement {
  const { Box, Text, Client } = elements
  const { columns, rows } = sizeOf(pet)
  const playing: PetProps = { creature: pet.id, mood: act.mood, id: act.id }
  const feet = footerRows + ROWS.floor

  const layout = bubble === null ? undefined : cutBubble(bubble.text, { columns: floatColumns - columns - ARROW_COLUMNS, rows: floatRows })
  // Above the lines of a turn, as far as there are rows for that.
  const lift = isWorking && layout !== undefined ? Math.max(0, Math.min(ROWS.working, floatRows - BORDERS - layout.lines.length)) : 0
  const speech: BubbleProps | undefined = bubble !== null && layout !== undefined ? { ...layout, id: bubble.id, tip: 'beside', outline: pet.palette.O } : undefined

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
      {speech && (
        <Box {...standingStyles.bubbleBeside} bottom={lift} right={columns}>
          <Client key="bubble" module="./Bubble.tsx" props={speech} width={speech.width + ARROW_COLUMNS} />
        </Box>
      )}
    </Box>
  )
}
