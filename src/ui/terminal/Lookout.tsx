import type { ClientModule } from 'claude-code'

import type { Cut } from '../../../types'
import type { UiMessage } from './messages'

/** Draws nothing, but tells what would cut a bubble in the room it has: lines of the terminal that nothing may float over. */
const Lookout: ClientModule<Record<string, never>, string> = (_, surface) => {
  const { Box } = surface.elements
  const { columns, rows, beneath } = surface
  if (rows === 0) return <Box />

  const cuts: Cut[] = beneath
    .filter(({ kind }) => kind === 'interface')
    .map(shape => ({ right: columns - shape.x - shape.columns, columns: shape.columns, bottom: rows - shape.y - shape.rows, rows: shape.rows }))
  const seen = JSON.stringify(cuts)
  if (seen !== (surface.state ?? '[]')) {
    const message: UiMessage = { type: 'cuts', cuts }
    surface.post(message)
    surface.setState(seen)
  }
  return <Box />
}

export default Lookout
