import type { Elements, RenderElement } from 'claude-code'

import type { Act } from '../../../types'
import { animationOf } from '../../creatures/model/animation'
import { CELL_HEIGHT } from '../../creatures/model/paint'
import type { Creature } from '../../creatures/model/creature'
import { starsOf } from '../../pet/nature'
import { STAR_COLOUR } from '../panes/card'
import type { CardArt, Details, Spacing } from '../panes/card'
import { wrap } from '../bubble-layout'
import { escape } from './bubble'
import { COLUMN } from './click-area'
import { toSvg } from './svg'

/** Pixels a dot of a pet in the list takes. */
const DOT = 3
/** About how many pixels a line of the card takes. */
const LINE = 18
const STAR = { size: 20, gap: 4 }
const STARS_WIDTH = 5 * STAR.size + 4 * STAR.gap
/** The words of the card in pixels. The panel has one size of text, so larger ones are drawn. */
const WORDS = { size: 15, line: 23, letter: 7.7, font: "system-ui,'Segoe UI',sans-serif" }
/** Where the tastes and the bars begin, how wide `100%` is, and how high a bar is. */
const NAME_WIDTH = 104
const PERCENT_WIDTH = 46
const BAR_HEIGHT = 9
/** From the middle of a line down to where its letters stand. */
const BASELINE = 5

/** The panel is as high as it needs, and takes parts of a line. */
export const PANEL_SPACING: Spacing = { parts: 0.6, stats: 0 }

/** Five stars in a row, larger than the letters would be: gold for those it has, grey for the rest. */
export function drawStars(rarity: number): string {
  const { size, gap } = STAR
  const points = Array.from({ length: 10 }, (_, index) => {
    const radius = index % 2 === 0 ? size / 2 : size / 4.6
    const angle = (index * Math.PI) / 5 - Math.PI / 2
    return `${(size / 2 + radius * Math.cos(angle)).toFixed(1)},${(size / 2 + radius * Math.sin(angle)).toFixed(1)}`
  }).join(' ')
  const stars = Array.from({ length: 5 }, (_, index) => {
    const fill = index < rarity ? `fill="${STAR_COLOUR}"` : 'fill="#8e8e99" fill-opacity=".3"'
    return `<polygon points="${points}" transform="translate(${index * (size + gap)})" ${fill}/>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${STARS_WIDTH} ${size}">${stars.join('')}</svg>`
}

/** Breaks a text into lines of about this many pixels. */
const linesOf = (text: string, width: number) => wrap(text, Math.max(1, Math.floor(width / WORDS.letter)))

/**
 * The tastes, the personality and the stats as one picture, as the panel draws
 * only so many. It tells no size of its own, so the editor makes it as wide as
 * its place. The editor gives it the colour of its own text.
 */
export function drawDetails({ facts, character, stats }: Details, colour: string, columns: number, spacing: Spacing): string {
  const width = columns * COLUMN
  const { size, line, font } = WORDS
  const parts: string[] = []
  let top = 0
  const write = (text: string, x: number, look = '') => parts.push(`<text x="${x}" y="${top + line / 2 + BASELINE}"${look}>${escape(text)}</text>`)

  for (const [name, value] of facts) {
    write(name, 0, ' opacity=".7"')
    for (const words of linesOf(value, width - NAME_WIDTH)) {
      write(words, NAME_WIDTH)
      top += line
    }
  }
  top += spacing.parts * line
  for (const words of linesOf(character, width)) {
    write(words, 0, ' opacity=".7" font-style="italic"')
    top += line
  }
  top += spacing.parts * line

  // What is left of a bar is a grey that reads on light and dark.
  const bar = Math.max(BAR_HEIGHT, width - NAME_WIDTH - PERCENT_WIDTH)
  const draw = (length: number, fill: string) =>
    parts.push(`<rect x="${NAME_WIDTH}" y="${top + (line - BAR_HEIGHT) / 2}" width="${length}" height="${BAR_HEIGHT}" rx="${BAR_HEIGHT / 2}" ${fill}/>`)
  for (const { name, percent } of stats) {
    write(name, 0)
    draw(bar, 'fill="#8e8e99" fill-opacity=".25"')
    if (percent > 0) draw(Math.max(BAR_HEIGHT, (bar * percent) / 100), `fill="${colour}"`)
    write(`${percent}%`, width, ' text-anchor="end" font-weight="bold"')
    top += line * (1 + spacing.stats)
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${top}"><g fill="currentColor" font-size="${size}" font-family="${font}">${parts.join('')}</g></svg>`
}

/** The details in words, for who cannot see the picture. */
const tell = ({ facts, character, stats }: Details) =>
  [...facts.map(([name, value]) => `${name}: ${value}`), character, ...stats.map(({ name, percent }) => `${name}: ${percent}%`)].join('\n')

/** The card's stars, pet and words for the VS Code panel, which draws pictures. */
export function drawCardPictures({ Svg }: Elements['vscode'], pet: Creature, act: Act): CardArt {
  return {
    stars: <Svg source={drawStars(pet.rarity)} alt={starsOf(pet)} width={STARS_WIDTH} height={STAR.size} />,
    portrait: (columns, rows) => {
      const dot = Math.max(1, Math.floor(Math.min((columns * COLUMN) / pet.width, (rows * LINE) / pet.height)))
      return <Svg source={toSvg(animationOf(pet, act), pet.palette)} alt={pet.id} width={pet.width * dot} height={pet.height * dot} />
    },
    details: (details, columns, spacing) => <Svg source={drawDetails(details, pet.palette.O, columns, spacing)} alt={tell(details)} />,
  }
}

/** Draws a creature sitting still, without the free row above it. */
export const drawStillPicture =
  ({ Svg }: Elements['vscode']) =>
  ({ id, animations, palette, width, height }: Creature): RenderElement => (
    <Svg source={toSvg([{ grid: animations.idle[0].grid.slice(CELL_HEIGHT), ms: 1000 }], palette)} alt={id} width={width * DOT} height={(height - CELL_HEIGHT) * DOT} />
  )
