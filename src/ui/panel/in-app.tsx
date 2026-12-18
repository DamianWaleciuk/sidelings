import type { Elements, RenderElement } from 'claude-code'

import type { Act } from '../../../types'
import { CELL_HEIGHT } from '../../creatures/model/paint'
import { playOf } from '../../creatures/model/play'
import type { Creature } from '../../creatures/model/creature'
import type { CardArt } from '../panes/card'
import { APP, CARD_ART, COLUMN, LINE, LIST_DOT, STILL_MS, appStyles, cardMarks } from '../styles/panel'
import { LOOKS } from '../styles/theme'
import { drawStarsPicture } from './card-art'
import { playing, toSvg } from './svg'

// The desktop app has a font without braille or blocks, so drawings in characters fall apart there. It
// draws pictures in its panes as the editor does, but gives them no colour of its text, so words stay words.

type App = Elements['desktop']

/** The stats under each other: the words as text, and each bar as a picture. */
export const drawAppStats =
  ({ Box, Text, Svg }: Pick<App, 'Box' | 'Text' | 'Svg'>, colour: string): CardArt['stats'] =>
  (stats, columns, spacing) => {
    const barColumns = Math.max(1, columns - APP.nameColumns - APP.percentColumns)
    const [width, height] = [barColumns * COLUMN, CARD_ART.barHeight]
    const bar = (length: number, fill: string) => `<rect width="${length}" height="${height}" rx="${height / 2}" ${fill}/>`
    return (
      <Box {...appStyles.list} width={columns} rowGap={spacing.stats}>
        {stats.map(({ name, percent }) => (
          <Box key={`stat-${name}`} {...appStyles.line}>
            <Box {...appStyles.name}>
              <Text>{name}</Text>
            </Box>
            <Box {...appStyles.bar} width={barColumns}>
              <Svg
                source={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${bar(width, cardMarks.missingBar)}${percent > 0 ? bar(Math.max(height, (width * percent) / 100), `fill="${colour}"`) : ''}</svg>`}
                alt=""
                width={width}
                height={height}
              />
            </Box>
            <Box {...appStyles.percent}>
              <Text {...LOOKS.title}>{`${percent}%`}</Text>
            </Box>
          </Box>
        ))}
      </Box>
    )
  }

/** The card in the desktop app: laid out as `art`, that of the terminal, with pictures for what that draws in characters. */
export const drawAppCard = ({ Box, Text, Svg }: App, pet: Creature, { mood, id }: Act, art: CardArt): CardArt => {
  const play = playOf(pet, { mood, id })
  return {
    ...art,
    stars: drawStarsPicture({ Svg })(pet),
    portrait: (columns, rows, facts, factsColumns) => {
      const place = art.size(columns, rows, facts, factsColumns)
      const width = place.columns * COLUMN
      const height = (width * pet.height) / pet.width
      return (
        <Box {...appStyles.portrait} width={place.columns} height={height / LINE}>
          <Svg source={toSvg(play.animation, play.palette, playing(play, id))} alt={pet.id} width={width} height={height} />
        </Box>
      )
    },
    stats: drawAppStats({ Box, Text, Svg }, pet.accent),
  }
}

/** A drawing that does not move, as a picture. */
export const drawAppStill =
  ({ Svg }: Pick<App, 'Svg'>) =>
  ({ id, still, palette }: Creature): RenderElement => {
    const grid = still.slice(CELL_HEIGHT)
    return <Svg source={toSvg([{ grid, ms: STILL_MS }], palette)} alt={id} width={(grid[0]?.length ?? 0) * LIST_DOT} height={grid.length * LIST_DOT} />
  }
