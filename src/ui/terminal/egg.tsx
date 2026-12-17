import type { Elements, RenderElement } from 'claude-code'

import { eggGrid } from '../../creatures/model/egg'
import { drawGrid } from '../grid'
import { petsStyles } from '../styles/panes'
import { EGG } from '../styles/theme'

type Parts = Pick<Elements['terminal'], 'Box' | 'Text'>

/** An egg that does not move. */
export const drawEgg = (elements: Parts, size: Parameters<typeof eggGrid>[0]): RenderElement => drawGrid(elements, eggGrid(size), EGG)

/** The egg of a tile. A click on it does `open`, where a button may hold a drawing. */
export const drawEggTile =
  (elements: Elements['terminal'] | Elements['desktop'] | Elements['mobile'], label: string, open: () => Promise<unknown>) =>
  (key: string): RenderElement => {
    const egg = drawEgg(elements, 'small')
    if (!('Client' in elements)) return egg
    const { Box, Button } = elements
    return (
      <Button key={key} plain label={label} onPress={open}>
        <Box {...petsStyles.eggButton}>{egg}</Box>
      </Button>
    )
  }
