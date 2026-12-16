import type { Elements, RenderElement } from 'claude-code'

import type { Act, Bubble } from '../../../types'
import type { Creature } from '../../creatures/model/creature'
import { isHungry } from '../../food/bowl'
import type { Bowl } from '../../food/bowl'
import type { Wording } from '../../words'
import { BORDERS, cutBubble } from '../bubble-layout'
import type { BubbleProps } from './Bubble'
import type { PetProps } from './Pet'
import { PROMPT_ROWS, drawLamp, drawStandingPet, sizeOf } from './standing-pet'

/** The line under the pet. */
const FLOOR_ROWS = 1
/** The rows of the prompt from its lower line up, with one line of text. */
const BOX_ROWS = 3
/** What tells that Claude works: the line that moves and a tip under it. The terminal draws them over all that floats. */
const WORKING_ROWS = 2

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
  return drawStandingPet(elements, { pet, act, bubble, room: { columns: floatColumns, rows: floatRows + PROMPT_ROWS - sizeOf(pet).rows } }, { height: 1 })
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
  const feet = footerRows + FLOOR_ROWS

  // One column is for the arrow.
  const layout = bubble === null ? undefined : cutBubble(bubble.text, { columns: floatColumns - columns - 1, rows: floatRows })
  // Above the lines of a turn, as far as there are rows for that.
  const lift = isWorking && layout !== undefined ? Math.max(0, Math.min(WORKING_ROWS, floatRows - BORDERS - layout.lines.length)) : 0
  const speech: BubbleProps | undefined = bubble !== null && layout !== undefined ? { ...layout, id: bubble.id, tip: 'beside', outline: pet.palette.O } : undefined

  return (
    <Box width={columns} height={1}>
      <Box key="bowl" position="absolute" bottom={footerRows - 1} left={0} width={columns} justifyContent="center">
        <Text dimColor={!isHungry(bowl)}>{`${pet.foodIcon} ${words.shortCount(bowl.tokens)}`}</Text>
      </Box>
      {/* From the blank column before the cell, so that it is one line with the prompt's. */}
      <Box key="floor" position="absolute" bottom={footerRows} left={-1}>
        <Text color="promptBorder">{'─'.repeat(columns + 1)}</Text>
      </Box>
      <Box position="absolute" bottom={feet} left={0}>
        <Client key="pet" module="./Pet.tsx" props={playing} width={columns} height={rows} />
      </Box>
      {drawLamp(elements, act, { columns, bottom: feet + rows, rows: floatRows + BOX_ROWS + footerRows - feet - rows })}
      {speech && (
        <Box position="absolute" anchor="above" bottom={lift} right={columns}>
          <Client key="bubble" module="./Bubble.tsx" props={speech} width={speech.width + 1} />
        </Box>
      )}
    </Box>
  )
}
