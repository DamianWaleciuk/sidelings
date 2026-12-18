import type { Elements, RenderElement } from 'claude-code'

import { CELL_HEIGHT, CELL_WIDTH, SOLID_SCALE, enlarge, paint, paintSolid } from '../creatures/model/paint'
import { EMPTY } from '../creatures/model/creature'
import type { Grid, Palette } from '../creatures/model/creature'
import type { Run } from '../creatures/model/paint'
import { DOTS, DRAWING } from './styles/theme'

type Parts = Pick<Elements['terminal'], 'Box' | 'Text'>

const drawLines = ({ Box, Text }: Parts, lines: Run[][], width: number): RenderElement => (
  <Box {...DRAWING} width={width}>
    {lines.map(runs => (
      <Text>
        {runs.map(({ text, color, background }) => (
          <Text color={color} backgroundColor={background}>{text}</Text>
        ))}
      </Text>
    ))}
  </Box>
)

/** A still drawing in braille characters. */
export const drawGrid = (elements: Parts, grid: Grid, palette: Palette): RenderElement =>
  drawLines(elements, paint(grid, palette), (grid[0]?.length ?? 0) / CELL_WIDTH)

/** How large a drawing can be: as it is, or an even number of times larger, as only then solid blocks fit its dots. */
export const scaleIn = (most: number): number => (most < SOLID_SCALE ? 1 : Math.floor(most / SOLID_SCALE) * SOLID_SCALE)

/** A drawing `scale` times larger, in solid blocks, or in braille where it is not larger. */
export function drawScaled(elements: Parts, grid: Grid, palette: Palette, scale: number): RenderElement {
  if (scale === 1) return drawGrid(elements, grid, palette)
  const large = enlarge(grid, scale / SOLID_SCALE)
  return drawLines(elements, paintSolid(large, palette), large[0]?.length ?? 0)
}

/** A still drawing as small boxes, as many as it has runs of dots of one colour, for a font that has no braille. Rows that are alike are one. */
export function drawBoxes({ Box }: Pick<Parts, 'Box'>, grid: Grid, palette: Palette): RenderElement {
  const rows: { row: string; count: number }[] = []
  for (const row of grid) {
    const last = rows.at(-1)
    if (last?.row === row) last.count += 1
    else rows.push({ row, count: 1 })
  }
  return (
    <Box {...DOTS.drawing} width={(grid[0]?.length ?? 0) / CELL_WIDTH}>
      {rows.map(({ row, count }) => (
        <Box {...DOTS.row} height={count / CELL_HEIGHT}>
          {[...row.matchAll(/(.)\1*/g)].map(([run]) => (
            <Box {...DOTS.run} width={run.length / CELL_WIDTH} backgroundColor={run[0] === EMPTY ? undefined : palette[run[0] ?? EMPTY]} />
          ))}
        </Box>
      ))}
    </Box>
  )
}
