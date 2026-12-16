import type { Elements, RenderElement } from 'claude-code'

import type { Creature } from '../../creatures/model/creature'
import { CELL_HEIGHT } from '../../creatures/model/paint'
import { statsOf, tastesOf } from '../../pet/nature'
import type { Wording } from '../../words'
import { wrap } from '../../text-width'

export const CARD_PANE = 'stats'
/** How many rows the card takes with room between its parts, and between its stats too. */
const SPACED_ROWS = 32
export const CARD_ROWS = 37

/** Empty lines between the parts of the card, and between its stats. */
export type Spacing = { parts: number; stats: number }

/** As much room as a window of this many rows leaves. */
export const spacingIn = (rows: number): Spacing => ({ parts: rows >= SPACED_ROWS ? 1 : 0, stats: rows >= CARD_ROWS ? 1 : 0 })

const CARD_COLUMNS = 96
/** Its border and the free columns inside it, on both sides. */
const PADDING = 2
const EDGES = 2 * (1 + PADDING)
const GAP = 2
/** What the tastes need beside the picture, and the picture beside them. With less they go under it. */
const FACTS_COLUMNS = 36
const PORTRAIT_COLUMNS = 18
/** Rows of the card beside its picture: the border, the name and stars, and the buttons. */
const OTHER_ROWS = 6
/** Rows of the picture: at most, and where the tastes are under it. */
const PICTURE_ROWS = { most: 21, stacked: 9 }
export const STAR_COLOUR = '#ffd75e'

type Parts = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button'>

/** Who the pet is, in words and numbers. */
export type Details = {
  facts: ReadonlyArray<readonly [name: string, value: string]>
  stats: ReturnType<typeof statsOf>
}

/** What each surface draws in its own way. */
export type CardArt = {
  /** How wide the card is inside and its picture are, where the card is only as wide as what is on it. */
  fit?: (facts: Details['facts']) => { inside: number; picture: number }
  stars: RenderElement
  /** Whether the pet and the tastes beside it stand on one line, and not in the middle of each other. */
  isAtFoot?: boolean
  /** The pet, as large as this room lets it be, or as the tastes are in `factsColumns`. */
  portrait: (columns: number, rows: number, facts: Details['facts'], factsColumns: number) => RenderElement
  /** The tastes under each other, across all of `columns`. */
  facts: (facts: Details['facts'], columns: number) => RenderElement
  /** The stats with their bars, across all of `columns`. */
  stats: (stats: Details['stats'], columns: number, spacing: Spacing) => RenderElement
}

export type CardProps = {
  pet: Creature
  words: Wording
  /** When the person got it, where that is known. */
  since: number | undefined
  art: CardArt
  columns: number
  /** The window to stand in the middle of, where there is one. */
  rows?: number
  /** The rows there are for all of the card, where it cannot be as high as it likes. */
  limit?: number
  spacing: Spacing
  feed: () => Promise<unknown>
  close: () => Promise<unknown>
}

/** The pet as a character card: its name and stars on top, then its picture beside its tastes, and under them its character and its stats, as wide as the card. */
export function drawCard({ Box, Text, Button }: Parts, card: CardProps): RenderElement {
  const { pet, words, since, art, columns, rows, limit = Infinity, spacing, feed, close } = card
  const colour = pet.palette.O
  const { name, character } = pet.about[words.language]
  const facts = [...tastesOf(pet, words), ...(since === undefined ? [] : [[words.facts.since, words.day(since)] as const])]
  const stats = statsOf(pet.nature, words)
  const fit = art.fit?.(facts)
  const width = Math.min(fit ? fit.inside + EDGES : CARD_COLUMNS, columns)
  const inside = Math.max(1, width - EDGES)
  const isSplit = inside >= PORTRAIT_COLUMNS + GAP + FACTS_COLUMNS
  const half = fit ? inside - GAP - fit.picture : Math.max(FACTS_COLUMNS, Math.floor((inside - GAP) / 2))
  const right = isSplit ? half : inside
  const left = isSplit ? inside - GAP - right : inside
  // What the rest of the card leaves for the picture.
  const under = wrap(character, inside).length + stats.length + (stats.length - 1) * spacing.stats
  const spare = limit - OTHER_ROWS - 4 * spacing.parts - under
  // The character has room above and below it, also where the other parts have none, unless the picture needs it.
  const margin = spacing.parts === 0 && spare - 2 >= pet.height / CELL_HEIGHT ? 1 : 0
  const room = spare - 2 * margin
  const pictureRows = Math.min(PICTURE_ROWS.most, room)
  return (
    <Box flexDirection="column" alignItems="center" justifyContent="center" width={columns} minHeight={rows} rowGap={spacing.parts}>
      <Box flexDirection="column" flexShrink={0} width={width} borderStyle="round" borderColor={colour} paddingX={PADDING} rowGap={spacing.parts}>
        <Box flexDirection="column" alignItems="center">
          <Text bold color={colour}>{name.toUpperCase()}</Text>
          {art.stars}
        </Box>
        <Box flexDirection={isSplit ? 'row' : 'column'} flexWrap="nowrap" alignItems={isSplit && art.isAtFoot ? 'flex-end' : 'center'} columnGap={GAP} rowGap={spacing.parts}>
          <Box width={left} flexShrink={0} justifyContent="center">
            {art.portrait(left, isSplit ? pictureRows : PICTURE_ROWS.stacked, facts, right)}
          </Box>
          <Box width={right} flexShrink={1}>
            {art.facts(facts, right)}
          </Box>
        </Box>
        <Box marginY={margin}>
          <Text italic dimColor>{character}</Text>
        </Box>
        {art.stats(stats, inside, spacing)}
      </Box>
      <Box flexDirection="row" columnGap={2}>
        <Button key="card-feed" hotkey="f" label={words.feed} onPress={feed} />
        <Button key="close" hotkey="c" role="dismiss" label={words.close} onPress={close} />
      </Box>
    </Box>
  )
}
