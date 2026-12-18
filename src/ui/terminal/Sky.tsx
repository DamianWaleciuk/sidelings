import type { ClientModule } from 'claude-code'

import { CREATURES } from '../../creatures/catalog'
import { TICK_MS, momentAt } from '../../creatures/model/animation'
import { CELL_HEIGHT } from '../../creatures/model/paint'
import { drawGrid } from '../grid'

/** The burst of a creature, its first `rows` rows; `id` is that of the act, so that each click begins it again. */
export type SkyProps = { creature: string; id: number; rows: number }

/** Plays the top of a burst, in step with `Pet.tsx`, which draws the rest of it. */
const Sky: ClientModule<SkyProps, { id: number; ms: number }> = ({ creature, id, rows }, surface) => {
  const { Box } = surface.elements
  const burst = CREATURES[creature]?.burst
  if (!burst) return <Box />

  const playing = surface.state
  if (playing === undefined) {
    surface.every(TICK_MS, () => {
      if (surface.state !== undefined) surface.setState({ ...surface.state, ms: surface.state.ms + TICK_MS })
    })
  }
  if (playing?.id !== id) surface.setState({ id, ms: 0 })

  const { grid } = momentAt(burst.animation, playing?.id === id ? playing.ms : 0, true).step
  return drawGrid(surface.elements, grid.slice(0, rows * CELL_HEIGHT), burst.palette)
}

export default Sky
