import type { Elements, RenderElement } from 'claude-code'

import type { Act } from '../../../types'
import { playOf } from '../../creatures/model/play'
import { CELL_HEIGHT } from '../../creatures/model/paint'
import type { Creature } from '../../creatures/model/creature'
import { MOST_STARS, barOf } from '../../pet/nature'
import { columnsOf } from '../../text-width'
import { drawGrid, drawScaled, scaleIn } from '../grid'
import type { CardArt } from '../panes/card'
import { BAR, CARD_ART, STAR, cardArtStyles } from '../styles/terminal'
import { COLOURS, LOOKS } from '../styles/theme'
import type { PetProps } from './Pet'
import { sizeOf } from './standing-pet'

/** Five stars in a row, larger than a letter: gold for those it has, grey for the rest. */
export const drawStars =
  ({ Box, Text }: Pick<Elements['terminal'], 'Box' | 'Text'>) =>
  ({ rarity }: Pick<Creature, 'rarity'>): RenderElement => (
    <Box {...cardArtStyles.stars}>
      {Array.from({ length: MOST_STARS }, (_, index) => (
        <Box key={`star-${index}`} {...cardArtStyles.star}>
          {STAR.map(line => (
            <Text color={index < rarity ? COLOURS.star : COLOURS.missing}>{line}</Text>
          ))}
        </Box>
      ))}
    </Box>
  )

/** The stats under each other, each with its bar and percentage, across all of `columns`. */
export const drawStats =
  ({ Box, Text }: Pick<Elements['terminal'], 'Box' | 'Text'>, colour: string): CardArt['stats'] =>
  (stats, columns, spacing) => {
    const barColumns = Math.max(1, columns - CARD_ART.name - CARD_ART.percent)
    return (
      <Box {...cardArtStyles.list} width={columns} rowGap={spacing.stats}>
        {stats.map(({ name, percent }) => {
          const { done, left } = barOf(percent, barColumns, [BAR, BAR])
          return (
            <Box key={`stat-${name}`} {...cardArtStyles.line}>
              <Box {...cardArtStyles.name}>
                <Text>{name}</Text>
              </Box>
              <Box {...cardArtStyles.bar} width={barColumns}>
                <Text color={colour}>{done}</Text>
                <Text color={COLOURS.missing}>{left}</Text>
              </Box>
              <Box {...cardArtStyles.percent}>
                <Text {...LOOKS.title}>{`${percent}%`}</Text>
              </Box>
            </Box>
          )
        })}
      </Box>
    )
  }

/** The card's stars, pet, words and bars in characters. The pet moves where drawing code runs, and stands still elsewhere. */
export function drawCardArt(elements: Elements['terminal'] | Elements['desktop'] | Elements['mobile'], pet: Creature, { mood, id }: Act): CardArt {
  const { Box, Text } = elements
  const size = sizeOf(pet)
  const scaleFor = (columns: number, rows: number) => scaleIn(Math.min(columns / size.columns, rows / size.rows))
  const factsWidth: CardArt['factsWidth'] = facts => CARD_ART.name + Math.max(...facts.map(([, value]) => columnsOf(value)))
  return {
    fit: facts => {
      const picture = CARD_ART.petScale * size.columns
      const asked = picture + CARD_ART.gap + factsWidth(facts)
      return { inside: Math.min(CARD_ART.inside.most, Math.max(CARD_ART.inside.least, asked)), picture }
    },
    factsWidth,
    size: (columns, rows) => {
      const scale = scaleFor(columns, rows)
      return { columns: size.columns * scale, rows: size.rows * scale }
    },
    besideBar: { left: CARD_ART.name, right: CARD_ART.percent },
    stars: drawStars(elements)(pet),
    portrait: (columns, rows) => {
      const scale = scaleFor(columns, rows)
      // There is no room for a burst.
      const props: PetProps = { creature: pet.id, mood, id, scale }
      return 'Client' in elements ? (
        <elements.Client key="pet" module="./Pet.tsx" props={props} width={size.columns * scale} height={size.rows * scale} />
      ) : (
        drawScaled(elements, playOf(pet, { mood, id }).still.grid, pet.palette, scale)
      )
    },
    facts: (facts, columns) => (
      <Box {...cardArtStyles.list} width={columns}>
        {facts.map(([name, value]) => (
          <Box key={`fact-${name}`} {...cardArtStyles.line}>
            <Box {...cardArtStyles.name}>
              <Text {...LOOKS.faint}>{name}</Text>
            </Box>
            <Box {...cardArtStyles.value}>
              <Text>{value}</Text>
            </Box>
          </Box>
        ))}
      </Box>
    ),
    stats: drawStats(elements, pet.palette.O),
  }
}

/** Draws a creature sitting still, without the free row above it. */
export const drawStill =
  (elements: Pick<Elements['terminal'], 'Box' | 'Text'>) =>
  ({ still, palette }: Creature): RenderElement =>
    drawGrid(elements, still.slice(CELL_HEIGHT), palette)
