import type { Elements, RenderElement } from 'claude-code'

import { CELL_WIDTH, paint } from '../creatures/model/paint'
import type { Grid, Palette } from '../creatures/model/creature'

/** A still drawing in braille characters. */
export function drawGrid({ Box, Text }: Pick<Elements['terminal'], 'Box' | 'Text'>, grid: Grid, palette: Palette): RenderElement {
  return (
    <Box flexDirection="column" width={(grid[0]?.length ?? 0) / CELL_WIDTH}>
      {paint(grid, palette).map(runs => (
        <Text>
          {runs.map(({ text, color }) => (
            <Text color={color}>{text}</Text>
          ))}
        </Text>
      ))}
    </Box>
  )
}
