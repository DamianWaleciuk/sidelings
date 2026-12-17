import type { ClientModule } from 'claude-code'

import { HARD_SPACE } from '../../text-width'
import { shieldStyles } from '../styles/terminal'

export type ShieldProps = { lines: readonly string[]; color?: string; dimColor?: boolean }

/** Lines of text that keep clicks to themselves, and do nothing with them: one beside the pet would go to what is under it, and a few in a row mark a line there. */
const Shield: ClientModule<ShieldProps> = ({ lines, color, dimColor }, surface) => {
  const { Box, Text } = surface.elements
  surface.onPointer(() => {})
  return (
    <Box {...shieldStyles.lines}>
      {lines.map(line => (
        <Text color={color} dimColor={dimColor}>{line.replaceAll(' ', HARD_SPACE)}</Text>
      ))}
    </Box>
  )
}

export default Shield
