import type { BoxProps, Elements, RenderElement } from 'claude-code'

import type { Act, Bubble } from '../../../types'
import type { Creature } from '../../creatures/model/creature'
import { CELL_HEIGHT, CELL_WIDTH } from '../../creatures/model/paint'
import { playOf } from '../../creatures/model/play'
import { LAMPS, LAMP_PALETTE } from '../../pet/lamp'
import { isBetterBeside, pageBubble } from '../bubble-layout'
import { drawBoxes, drawGrid } from '../grid'
import { BORDERS, TIP_ROWS } from '../styles/bubble'
import { ARROW_COLUMNS, BOXED_SPARE, ROWS, standingStyles } from '../styles/terminal'
import type { BubbleProps } from './Bubble'
import type { PetProps } from './Pet'
import { reelOf } from './reel'
import type { ReelProps } from './PetReel'

/** How much room a creature takes, in characters. */
export const sizeOf = ({ width, height }: Creature) => ({ columns: width / CELL_WIDTH, rows: height / CELL_HEIGHT })

/** The row of characters, from the top of the creature's frame, that its eyes are in. `still` is drawn alone, so this builds no other frame. */
export const eyeRowOf = ({ still }: Creature): number => Math.floor(Math.max(0, still.findIndex(row => row.includes('E'))) / CELL_HEIGHT)

export type StandingPet = {
  pet: Creature
  act: Act
  bubble: Bubble | null
  /** What there is for the bubble, the lamp or the burst, above the pet. */
  room: { columns: number; rows: number; /** Over its head, where that is less: from the left edge of the pet to the right, as the desktop app covers what is left of it. */ overColumns?: number }
  /** What there is for a bubble beside the pet, where it would stand, and whether its arrow would point at the pet there. */
  beside: { rows: number; place: BoxProps; isLevel: boolean }
  /** Whether the font has no braille, as in the desktop app: then all is drawn in small boxes. */
  hasNoBraille?: boolean
  /** Whether it stands still, as where the app gave up on the one that moves. */
  isStill?: boolean
  /** The key of the pet that moves in small boxes. */
  petKey?: string
}

/** The lamp at bedtime, over a pet this wide whose head is at `bottom`, where there are rows for it. */
export function drawLamp(elements: Elements['terminal'] | Elements['desktop'], act: Act, { columns, left = 0, bottom, rows, hasNoBraille = false }: { columns: number; left?: number; bottom: number; rows: number; hasNoBraille?: boolean }): RenderElement | undefined {
  const lamp = LAMPS[act.mood]
  if (lamp === undefined || lamp.length / CELL_HEIGHT > rows) return undefined
  const { Box } = elements
  return (
    <Box {...standingStyles.lamp} bottom={bottom} left={left + (columns - (lamp[0]?.length ?? 0) / CELL_WIDTH) / 2}>
      {hasNoBraille ? drawBoxes(elements, lamp, LAMP_PALETTE) : drawGrid(elements, lamp, LAMP_PALETTE)}
    </Box>
  )
}

/**
 * The pet itself, at the foot of a box that grows upwards. Its burst plays where
 * there is no bubble, the top cut where the rows over it are few: with none it is still seen in the row of the hop and around the pet.
 */
export function drawPet(elements: Elements['terminal'] | Elements['desktop'], { pet, act: { mood, id, hasBurst = false }, bubble, hasNoBraille = false, isStill = false, petKey = 'pet' }: Pick<StandingPet, 'pet' | 'act' | 'bubble' | 'hasNoBraille' | 'isStill' | 'petKey'>, rowsOver: number): RenderElement {
  const { Client } = elements
  const { columns, rows } = sizeOf(pet)
  const isBursting = hasBurst && bubble === null
  const burstRows = isBursting ? Math.max(0, Math.min(ROWS.burst, rowsOver)) : 0
  const props: PetProps = { creature: pet.id, mood, id, ...(isBursting && { hasBurst: true, burstRows }) }
  if (isStill) {
    const { still, palette } = playOf(pet, { mood, id })
    return drawBoxes(elements, still.grid, palette)
  }
  if (hasNoBraille) {
    const reel: ReelProps = { ...props, reel: reelOf(pet, props) }
    return <Client key={petKey} module="./PetReel.tsx" props={reel} width={columns} height={rows + burstRows} />
  }
  return <Client key="pet" module="./Pet.tsx" props={props} width={columns} height={rows + burstRows} />
}

/** How wide a bubble is, with the column of its arrow. */
export const widthOf = ({ width, tip }: BubbleProps): number => width + (tip === 'beside' ? ARROW_COLUMNS : 0)

/**
 * The bubble over the pet, coming down over the empty row kept for a hop where the rows
 * are few, or beside it where that shows more of the text at once. With `overColumns`, one
 * wider than the pet reaches out to its right.
 */
export function placeAround({ pet, bubble, room: given, beside, hasNoBraille = false }: Omit<StandingPet, 'act'>): { speech: BubbleProps; place: BoxProps } | undefined {
  if (bubble === null) return undefined
  const { columns, rows } = sizeOf(pet)
  const look = { id: bubble.id, outline: pet.accent, ...(hasNoBraille && { isBoxed: true }) }
  const spare = hasNoBraille ? BOXED_SPARE : 0
  const room = { rows: given.rows, columns: given.columns - spare }
  const overColumns = Math.min(given.columns, given.overColumns ?? given.columns) - spare

  const over = pageBubble(bubble.text, { columns: overColumns, rows: room.rows + ROWS.hop - TIP_ROWS })
  const next = beside.isLevel || over === undefined ? pageBubble(bubble.text, { columns: room.columns - columns - ARROW_COLUMNS, rows: beside.rows }) : undefined
  if (isBetterBeside(over, next)) return { speech: { ...next, ...look, tip: 'beside' }, place: { ...beside.place, bottom: 0, right: columns } }

  if (over === undefined) return undefined
  const lowered = Math.max(0, (over.pages[0]?.length ?? 0) + BORDERS + TIP_ROWS - room.rows)
  const onRight = given.overColumns === undefined ? 0 : Math.max(0, over.width - columns)
  return { speech: { ...over, ...look, tip: onRight + columns / 2 }, place: { ...standingStyles.bubbleAbove, bottom: rows - lowered, right: 0 - onRight } }
}

/** The pet at the foot of a box, with its lamp or bubble above it, all floating up from there. */
export function drawStandingPet(elements: Elements['terminal'] | Elements['desktop'], { pet, act, bubble, room, beside, hasNoBraille, isStill, petKey }: StandingPet, box: BoxProps): RenderElement {
  const { Box, Client } = elements
  const { columns, rows } = sizeOf(pet)
  const placed = placeAround({ pet, bubble, room, beside, hasNoBraille })

  return (
    <Box width={columns} {...box}>
      <Box {...standingStyles.pet}>
        {drawPet(elements, { pet, act, bubble, hasNoBraille, isStill, petKey }, room.rows)}
      </Box>
      {drawLamp(elements, act, { columns, bottom: rows, rows: room.rows, hasNoBraille })}
      {placed && (
        <Box {...placed.place}>
          <Client key="bubble" module="./Bubble.tsx" props={placed.speech} width={widthOf(placed.speech) + (hasNoBraille ? BOXED_SPARE : 0)} />
        </Box>
      )}
    </Box>
  )
}
