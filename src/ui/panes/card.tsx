import type { Elements, RenderElement } from 'claude-code'

import type { Creature } from '../../creatures/model/creature'
import { CELL_HEIGHT } from '../../creatures/model/paint'
import { statsOf, tastesOf } from '../../pet/nature'
import type { Wording } from '../../words'
import { wrap } from '../../text-width'
import { CARD, PANE_ROWS, cardStyles } from '../styles/panes'
import type { Spacing } from '../styles/panes'
import { LOOKS } from '../styles/theme'

export const CARD_PANE = 'stats'

/** As much room as a window of this many rows leaves. */
export const spacingIn = (rows: number): Spacing => ({ parts: rows >= CARD.spacedRows ? 1 : 0, stats: rows >= PANE_ROWS.card ? 1 : 0 })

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
  /** How wide the tastes are with each on one line. */
  factsWidth: (facts: Details['facts']) => number
  /** How large `portrait` draws the pet in this room, which it may outgrow where it can be no smaller. */
  size: (columns: number, rows: number, facts: Details['facts'], factsColumns: number) => { columns: number; rows: number }
  /** The columns before the bar of a stat and after it. */
  besideBar: { left: number; right: number }
  /** Whether the surface puts the border and the padding of a box around its width, and not inside it. */
  isFrameAround?: boolean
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

/** The width to give the frame, for a card of this many columns in all. */
export const frameWidthOf = (columns: number, { isFrameAround = false }: Pick<CardArt, 'isFrameAround'>): number => (isFrameAround ? Math.max(1, columns - CARD.edges) : columns)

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
  /** Brings the pet out, where the card is of one that is not. */
  choose?: () => Promise<unknown>
  close: () => Promise<unknown>
}

/** The pet as a character card: its name and stars on top, then its picture beside its tastes, and under them its character and its stats, as wide as the card. */
export function drawCard({ Box, Text, Button }: Parts, card: CardProps): RenderElement {
  const { pet, words, since, art, columns, rows, limit = Infinity, spacing, feed, choose, close } = card
  const colour = pet.accent
  const { name, character } = pet.about[words.language]
  const facts = [...tastesOf(pet, words), ...(since === undefined ? [] : [[words.facts.since, words.day(since)] as const])]
  const stats = statsOf(pet.nature, words)
  const fit = art.fit?.(facts)
  const width = Math.min(fit ? fit.inside + CARD.edges : CARD.columns, columns)
  const inside = Math.max(1, width - CARD.edges)
  const isSplit = inside >= CARD.portraitColumns + CARD.gap + CARD.factsColumns
  const half = fit ? inside - CARD.gap - fit.picture : Math.max(CARD.factsColumns, Math.floor((inside - CARD.gap) / 2))
  const right = isSplit ? half : inside
  const left = isSplit ? inside - CARD.gap - right : inside
  // What the rest of the card leaves for the picture.
  const under = wrap(character, inside).length + stats.length + (stats.length - 1) * spacing.stats
  const spare = limit - CARD.otherRows - CARD.partGaps * spacing.parts - under
  // The character has room above and below it, also where the other parts have none, unless the picture needs it.
  const margin = spacing.parts === 0 && spare - 2 * CARD.characterMargin >= pet.height / CELL_HEIGHT ? CARD.characterMargin : 0
  const room = spare - 2 * margin
  const pictureRows = Math.min(CARD.pictureRows.most, room)
  return (
    <Box {...cardStyles.pane} width={columns} minHeight={rows} rowGap={spacing.parts}>
      <Box {...cardStyles.frame} width={frameWidthOf(width, art)} borderColor={colour} rowGap={spacing.parts}>
        <Box {...cardStyles.heading}>
          <Text {...LOOKS.title} color={colour}>{name.toUpperCase()}</Text>
          {art.stars}
        </Box>
        <Box {...cardStyles.who} flexDirection={isSplit ? 'row' : 'column'} alignItems={isSplit && art.isAtFoot ? 'flex-end' : 'center'} rowGap={spacing.parts}>
          <Box {...cardStyles.portrait} width={left}>
            {art.portrait(left, isSplit ? pictureRows : CARD.pictureRows.stacked, facts, right)}
          </Box>
          <Box {...cardStyles.facts} width={right}>
            {art.facts(facts, right)}
          </Box>
        </Box>
        <Box marginY={margin}>
          <Text {...LOOKS.quote}>{character}</Text>
        </Box>
        {art.stats(stats, inside, spacing)}
      </Box>
      <Box {...cardStyles.buttons}>
        {choose === undefined ? <Button key="card-feed" hotkey="f" label={words.feed} onPress={feed} /> : <Button key="choose" hotkey="p" label={words.choose} onPress={choose} />}
        <Button key="close" hotkey="c" role="dismiss" label={words.close} onPress={close} />
      </Box>
    </Box>
  )
}
