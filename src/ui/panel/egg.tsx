import type { Elements, RenderElement } from 'claude-code'

import type { Hatching } from '../../../types'
import { CREATURES } from '../../creatures/catalog'
import { eggGrid } from '../../creatures/model/egg'
import { petName } from '../../words'
import type { Wording } from '../../words'
import { shadowOf } from '../hatch/shadow'
import { SKETCH } from '../hatch/motion'
import { COLUMN, HATCH_PICTURE, LIST_DOT, STILL_MS, eggPictureStyles } from '../styles/panel'
import { EGG } from '../styles/theme'
import { drawClickArea } from './click-area'
import { hatchSvg, hatchedSvg, restingEggSvg } from './hatch'
import { toSvg } from './svg'

/** A picture with the place to click over all of it. */
function drawClickable(elements: Elements['vscode'], { key, source, alt, width, height, open }: { key: string; source: string; alt: string; width: number; height: number; open: () => Promise<unknown> }): RenderElement {
  const { Box, Svg } = elements
  return (
    <Box {...eggPictureStyles.picture}>
      <Svg source={source} alt={alt} width={width} height={height} />
      {drawClickArea(elements, { key, width, height, onPress: open })}
    </Box>
  )
}

/** The egg of a tile, which does not move, and where it is clicked. */
export function drawEggPicture(elements: Elements['vscode'], { key, alt, open }: { key: string; alt: string; open: () => Promise<unknown> }): RenderElement {
  const grid = eggGrid('small')
  const [width, height] = [(grid[0]?.length ?? 0) * LIST_DOT, grid.length * LIST_DOT]
  return drawClickable(elements, { key, source: toSvg([{ grid, ms: STILL_MS }], EGG), alt, width, height, open })
}

/** The large egg, its opening, and then who was in it: a picture each, so that the end is not told before and does not open again. */
export function drawHatchingPicture(elements: Elements['vscode'], { hatching: { phase, creature: id, id: play }, words, columns, open }: { hatching: Hatching; words: Wording; columns: number; open: () => Promise<unknown> }): RenderElement {
  const all = Object.values(CREATURES)
  const target = all.findIndex(one => one.id === id)
  const creature = all[target]
  const width = Math.min(HATCH_PICTURE.mostWidth, columns * COLUMN)
  const size = { key: 'egg', width, height: Math.round((width * SKETCH.height) / SKETCH.width), open }
  if (creature === undefined || phase === 'egg') return drawClickable(elements, { ...size, source: restingEggSvg(words.clickEgg), alt: words.egg })

  const name = petName(creature, words.language)
  const hatched = { creature, name: name.toUpperCase(), play }
  if (phase === 'shown') return drawClickable(elements, { ...size, source: hatchedSvg(hatched), alt: name })
  return drawClickable(elements, { ...size, source: hatchSvg({ ...hatched, shadows: all.map(({ still }) => shadowOf(still)), target }), alt: words.egg })
}
