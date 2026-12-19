import type { ClientModule } from 'claude-code'

import type { UiMessage } from './messages'

/**
 * Draws nothing, but tells how far up the prompt's lower line is. It stands over the end of that line, from the foot of
 * the window up. Of all under the prompt only the line may be floated over, so it is the lowest shape of that kind.
 */
const Level: ClientModule<Record<string, never>, number> = (_, surface) => {
  const { Box } = surface.elements
  const { rows, beneath } = surface
  const under = beneath.filter(({ kind }) => kind === 'conversation').map(shape => rows - shape.y - shape.rows)
  const footerRows = Math.min(...under)
  // None in sight, as while the prompt is gone: the floor stays.
  if (Number.isFinite(footerRows) && footerRows > 0 && footerRows !== surface.state) {
    const message: UiMessage = { type: 'footer', rows: footerRows }
    surface.post(message)
    surface.setState(footerRows)
  }
  return <Box />
}

export default Level
