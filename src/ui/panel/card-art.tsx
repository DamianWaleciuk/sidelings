import type { Elements, RenderElement } from 'claude-code'

import type { Act } from '../../../types'
import { playOf } from '../../creatures/model/play'
import { CELL_HEIGHT } from '../../creatures/model/paint'
import type { Creature } from '../../creatures/model/creature'
import { MOST_STARS, starsOf } from '../../pet/nature'
import { columnsOf, wrap } from '../../text-width'
import type { CardArt, Details } from '../panes/card'
import { CARD_ART, COLUMN, LINE, LIST_DOT, STILL_MS, cardArtStyles, cardMarks } from '../styles/panel'
import type { Spacing } from '../styles/panes'
import { escape } from './bubble'
import { playing, toSvg } from './svg'

const { star: STAR, words: WORDS, nameWidth: NAME_WIDTH, percentWidth: PERCENT_WIDTH, barHeight: BAR_HEIGHT } = CARD_ART
const STARS_WIDTH = MOST_STARS * STAR.size + (MOST_STARS - 1) * STAR.gap

/** Five stars in a row, larger than the letters would be: gold for those it has, grey for the rest. */
export function drawStars(rarity: number): string {
  const { size, gap, points: corners, notch } = STAR
  const points = Array.from({ length: 2 * corners }, (_, index) => {
    const radius = index % 2 === 0 ? size / 2 : size / notch
    const angle = (index * Math.PI) / corners - Math.PI / 2
    return `${(size / 2 + radius * Math.cos(angle)).toFixed(1)},${(size / 2 + radius * Math.sin(angle)).toFixed(1)}`
  }).join(' ')
  const stars = Array.from({ length: MOST_STARS }, (_, index) => {
    const fill = index < rarity ? cardMarks.star : cardMarks.missingStar
    return `<polygon points="${points}" transform="translate(${index * (size + gap)})" ${fill}/>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${STARS_WIDTH} ${size}">${stars.join('')}</svg>`
}

/** Breaks a text into lines of about this many pixels. */
const linesOf = (text: string, width: number) => wrap(text, Math.max(1, Math.floor(width / WORDS.letter)))

/** A text at `x` on the line that begins at `top`. */
const write = (text: string, x: number, top: number, look = '') => `<text x="${x}" y="${top + WORDS.line / 2 + CARD_ART.baseline}"${look && ` ${look}`}>${escape(text)}</text>`

/**
 * Words as a picture. It tells no size of its own, so the editor makes it as wide
 * as its place. The editor gives it the colour of its own text.
 */
const toPicture = (parts: readonly string[], width: number, height: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><g fill="currentColor" font-size="${WORDS.size}" font-family="${WORDS.font}">${parts.join('')}</g></svg>`

/** How high the tastes are, in pixels. */
const heightOfFacts = (facts: Details['facts'], columns: number) =>
  facts.reduce((sum, [, value]) => sum + linesOf(value, columns * COLUMN - NAME_WIDTH).length * WORDS.line, 0)

/** How wide the pet is, in columns, where without the free row above it it is as high as the tastes. */
export const portraitColumns = ({ width, height }: Pick<Creature, 'width' | 'height'>, facts: Details['facts'], factsColumns: number): number =>
  (heightOfFacts(facts, factsColumns) * width) / (height - CELL_HEIGHT) / COLUMN

/** The tastes under each other. */
export function drawFacts(facts: Details['facts'], columns: number): string {
  const width = columns * COLUMN
  const parts: string[] = []
  let top = 0
  for (const [name, value] of facts) {
    parts.push(write(name, 0, top, cardMarks.factName))
    for (const words of linesOf(value, width - NAME_WIDTH)) {
      parts.push(write(words, NAME_WIDTH, top))
      top += WORDS.line
    }
  }
  return toPicture(parts, width, heightOfFacts(facts, columns))
}

/** The stats under each other, each with its bar and percentage. */
export function drawStats(stats: Details['stats'], colour: string, columns: number, spacing: Spacing): string {
  const width = columns * COLUMN
  const bar = Math.max(BAR_HEIGHT, width - NAME_WIDTH - PERCENT_WIDTH)
  const step = WORDS.line * (1 + spacing.stats)
  const parts = stats.flatMap(({ name, percent }, index) => {
    const top = index * step
    const draw = (length: number, fill: string) =>
      `<rect x="${NAME_WIDTH}" y="${top + (WORDS.line - BAR_HEIGHT) / 2}" width="${length}" height="${BAR_HEIGHT}" rx="${BAR_HEIGHT / 2}" ${fill}/>`
    return [
      write(name, 0, top),
      draw(bar, cardMarks.missingBar),
      percent > 0 ? draw(Math.max(BAR_HEIGHT, (bar * percent) / 100), `fill="${colour}"`) : '',
      write(`${percent}%`, width, top, cardMarks.percent),
    ]
  })
  return toPicture(parts, width, stats.length * step)
}

/** The stars of a creature as a picture. */
export const drawStarsPicture =
  ({ Svg }: Pick<Elements['vscode'], 'Svg'>) =>
  (creature: Pick<Creature, 'rarity'>): RenderElement => <Svg source={drawStars(creature.rarity)} alt={starsOf(creature)} width={STARS_WIDTH} height={STAR.size} />

/** The stats as a picture, and as a text for who cannot see it. */
export const drawStatsPicture =
  ({ Svg }: Pick<Elements['vscode'], 'Svg'>, colour: string): CardArt['stats'] =>
  (stats, columns, spacing) => <Svg source={drawStats(stats, colour, columns, spacing)} alt={stats.map(({ name, percent }) => `${name}: ${percent}%`).join('\n')} />

/** The card's stars, pet and words for the VS Code panel, which draws pictures. */
export function drawCardPictures({ Box, Svg }: Elements['vscode'], pet: Creature, { mood, id }: Act): CardArt {
  // There is no room for a burst.
  const play = playOf(pet, { mood, id })
  // As high as the tastes, or smaller where there are not the columns for that: the narrower it is, the more lines they take.
  const size: CardArt['size'] = (columns, _rows, facts, factsColumns) => {
    const wanted = portraitColumns(pet, facts, factsColumns)
    const width = Math.min(columns, wanted)
    return { columns: width, rows: (heightOfFacts(facts, factsColumns) / LINE) * (width / wanted) }
  }
  return {
    stars: drawStarsPicture({ Svg })(pet),
    isAtFoot: true,
    factsWidth: facts => Math.ceil((NAME_WIDTH + Math.max(...facts.map(([, value]) => columnsOf(value))) * WORDS.letter) / COLUMN),
    size,
    besideBar: { left: NAME_WIDTH / COLUMN, right: PERCENT_WIDTH / COLUMN },
    // As wide as its place, like the tastes: so they stay as high as each other, however wide the editor's columns are.
    portrait: (columns, rows, facts, factsColumns) => (
      <Box {...cardArtStyles.portrait} width={size(columns, rows, facts, factsColumns).columns}>
        <Svg source={toSvg(play.animation, play.palette, playing(play, id))} alt={pet.id} />
      </Box>
    ),
    // The words again as a text, for who cannot see the pictures.
    facts: (facts, columns) => <Svg source={drawFacts(facts, columns)} alt={facts.map(([name, value]) => `${name}: ${value}`).join('\n')} />,
    stats: drawStatsPicture({ Svg }, pet.palette.O),
  }
}

/** Draws a creature sitting still, without the free row above it. */
export const drawStillPicture =
  ({ Svg }: Elements['vscode']) =>
  ({ id, still, palette, width, height }: Creature): RenderElement => (
    <Svg source={toSvg([{ grid: still.slice(CELL_HEIGHT), ms: STILL_MS }], palette)} alt={id} width={width * LIST_DOT} height={(height - CELL_HEIGHT) * LIST_DOT} />
  )
