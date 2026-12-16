import type { Elements, RenderElement } from 'claude-code'

import type { Creature } from '../../creatures/model/creature'
import { showDay } from '../../pet/collection'
import { statsOf, tastesOf } from '../../pet/nature'

export const CARD_PANE = 'stats'
/** How many rows the card takes with room between its parts, and between its stats too. */
const SPACED_ROWS = 25
export const CARD_ROWS = 30

/** Empty lines between the parts of the card, and between its stats. */
export type Spacing = { parts: number; stats: number }

/** As much room as a window of this many rows leaves. */
export const spacingIn = (rows: number): Spacing => ({ parts: rows >= SPACED_ROWS ? 1 : 0, stats: rows >= CARD_ROWS ? 1 : 0 })

const CARD_COLUMNS = 96
/** Its border and the free columns inside it, on both sides. */
const PADDING = 2
const EDGES = 2 * (1 + PADDING)
const GAP = 2
/** What the words need beside the picture, and the picture beside them. With less they go under it. */
const DETAILS_COLUMNS = 36
const PORTRAIT_COLUMNS = 18
/** Rows the sentence about its personality takes, about. */
const CHARACTER_ROWS = 3
/** Rows of the picture where the words are under it. */
const STACKED_ROWS = 9
export const STAR_COLOUR = '#ffd75e'

type Parts = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button'>

/** Who the pet is, in words and numbers. */
export type Details = {
  facts: ReadonlyArray<readonly [name: string, value: string]>
  /** Its personality, in a sentence or two. */
  character: string
  stats: ReturnType<typeof statsOf>
}

/** What each surface draws in its own way. */
export type CardArt = {
  stars: RenderElement
  /** The pet, as large as this room lets it be. */
  portrait: (columns: number, rows: number) => RenderElement
  /** The tastes, the personality and the stats under each other, across all of `columns`. */
  details: (details: Details, columns: number, spacing: Spacing) => RenderElement
}

export type CardProps = {
  pet: Creature
  character: string
  /** When the person got it, where that is known. */
  since: number | undefined
  art: CardArt
  /** The room there is; `rows` only where the card has a window to stand in the middle of. */
  columns: number
  rows?: number
  spacing: Spacing
  feed: () => Promise<unknown>
  close: () => Promise<unknown>
}

/** The pet as a character card: its name and stars on top, then its picture on the left half and who it is on the right. */
export function drawCard({ Box, Text, Button }: Parts, card: CardProps): RenderElement {
  const { pet, character, since, art, columns, rows, spacing, feed, close } = card
  const colour = pet.palette.O
  const details: Details = {
    facts: [...tastesOf(pet.nature), ...(since === undefined ? [] : [['Yours since', showDay(since)] as const])],
    character,
    stats: statsOf(pet.nature),
  }
  const width = Math.min(CARD_COLUMNS, columns)
  const inside = Math.max(1, width - EDGES)
  const isSplit = inside >= PORTRAIT_COLUMNS + GAP + DETAILS_COLUMNS
  const right = isSplit ? Math.max(DETAILS_COLUMNS, Math.floor((inside - GAP) / 2)) : inside
  const left = isSplit ? inside - GAP - right : inside
  const { facts, stats } = details
  const detailRows = facts.length + CHARACTER_ROWS + stats.length + 2 * spacing.parts + (stats.length - 1) * spacing.stats
  return (
    <Box flexDirection="column" alignItems="center" justifyContent="center" width={columns} minHeight={rows} rowGap={spacing.parts}>
      <Box flexDirection="column" flexShrink={0} width={width} borderStyle="round" borderColor={colour} paddingX={PADDING} rowGap={spacing.parts}>
        <Box flexDirection="column" alignItems="center">
          <Text bold color={colour}>{pet.id.toUpperCase()}</Text>
          {art.stars}
        </Box>
        <Box flexDirection={isSplit ? 'row' : 'column'} flexWrap="nowrap" alignItems="center" columnGap={GAP} rowGap={spacing.parts}>
          <Box width={left} flexShrink={0} justifyContent="center">
            {art.portrait(left, isSplit ? detailRows : STACKED_ROWS)}
          </Box>
          <Box width={right} flexShrink={1}>
            {art.details(details, right, spacing)}
          </Box>
        </Box>
      </Box>
      <Box flexDirection="row" columnGap={2}>
        <Button key="card-feed" hotkey="f" label="feed" onPress={feed} />
        <Button key="close" hotkey="c" role="dismiss" label="close" onPress={close} />
      </Box>
    </Box>
  )
}
