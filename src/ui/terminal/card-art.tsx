import type { Elements, RenderElement } from 'claude-code'

import type { Act } from '../../../types'
import { animationOf } from '../../creatures/model/animation'
import { CELL_HEIGHT, enlarge } from '../../creatures/model/paint'
import type { Creature, Grid } from '../../creatures/model/creature'
import { barOf } from '../../pet/nature'
import { drawGrid } from '../grid'
import { STAR_COLOUR } from '../panes/card'
import type { CardArt } from '../panes/card'
import type { PetProps } from './Pet'
import { sizeOf } from './standing-pet'

/** A star two characters high, with a free column before the next. */
const STAR: Grid = [
  '....SS......',
  '....SS......',
  'SSSSSSSSSS..',
  '.SSSSSSSS...',
  '..SSSSSS....',
  '..SSSSSS....',
  '.SSS..SSS...',
  '.SS....SS...',
]
/** What it does not have, of stars and of a stat. A colour of its own: dimmed text is hardly seen in some terminals. */
const MISSING = '#3f3f49'
/** Solid, and a little lower than its line, so that bars under each other do not run together. */
const BAR = '▆'
const NAME_COLUMNS = 14
const PERCENT_COLUMNS = 5

/** The card's stars, pet, words and bars in characters. The pet moves where drawing code runs, and stands still elsewhere. */
export function drawCardArt(elements: Elements['terminal'] | Elements['desktop'] | Elements['mobile'], pet: Creature, act: Act): CardArt {
  const { Box, Text } = elements
  const size = sizeOf(pet)
  return {
    stars: (
      <Box flexDirection="row">
        {Array.from({ length: 5 }, (_, index) => (
          <Box key={`star-${index}`}>{drawGrid(elements, STAR, { S: index < pet.rarity ? STAR_COLOUR : MISSING })}</Box>
        ))}
      </Box>
    ),
    portrait: (columns, rows) => {
      const scale = Math.max(1, Math.floor(Math.min(columns / size.columns, rows / size.rows)))
      const props: PetProps = { creature: pet.id, ...act, scale }
      return 'Client' in elements ? (
        <elements.Client key="pet" module="./Pet.tsx" props={props} width={size.columns * scale} height={size.rows * scale} />
      ) : (
        drawGrid(elements, enlarge(animationOf(pet, act)[0].grid, scale), pet.palette)
      )
    },
    details: ({ facts, character, stats }, columns, spacing) => {
      const barColumns = Math.max(1, columns - NAME_COLUMNS - PERCENT_COLUMNS)
      return (
        <Box flexDirection="column" width={columns} rowGap={spacing.parts}>
          <Box flexDirection="column">
            {facts.map(([name, value]) => (
              <Box key={`fact-${name}`} flexDirection="row" flexWrap="nowrap">
                <Box width={NAME_COLUMNS} flexShrink={0}>
                  <Text dimColor>{name}</Text>
                </Box>
                <Box flexShrink={1}>
                  <Text>{value}</Text>
                </Box>
              </Box>
            ))}
          </Box>
          <Text italic dimColor>{character}</Text>
          <Box flexDirection="column" rowGap={spacing.stats}>
            {stats.map(({ name, percent }) => {
              const { done, left } = barOf(percent, barColumns, [BAR, BAR])
              return (
                <Box key={`stat-${name}`} flexDirection="row" flexWrap="nowrap">
                  <Box width={NAME_COLUMNS} flexShrink={0}>
                    <Text>{name}</Text>
                  </Box>
                  <Box flexDirection="row" width={barColumns} flexShrink={0}>
                    <Text color={pet.palette.O}>{done}</Text>
                    <Text color={MISSING}>{left}</Text>
                  </Box>
                  <Box width={PERCENT_COLUMNS} flexShrink={0} justifyContent="flex-end">
                    <Text bold>{`${percent}%`}</Text>
                  </Box>
                </Box>
              )
            })}
          </Box>
        </Box>
      )
    },
  }
}

/** Draws a creature sitting still, without the free row above it. */
export const drawStill =
  (elements: Pick<Elements['terminal'], 'Box' | 'Text'>) =>
  ({ animations, palette }: Creature): RenderElement =>
    drawGrid(elements, animations.idle[0].grid.slice(CELL_HEIGHT), palette)
