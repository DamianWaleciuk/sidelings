import type { ClientModule } from 'claude-code'

import { SIDES, bottomEdge } from './bubble-layout'
import type { BubbleLayout } from './bubble-layout'
import type { UiMessage } from '../shared/messages'

export type BubbleProps = BubbleLayout & {
  id: number
  /** Columns from the bubble's right edge to the middle of the pet, where the arrow points. */
  tipRight: number
  /** The pet's own colours, so the two read as one drawing. */
  outline: string
  accent: string
}

/** A speech bubble above the pet; a click anywhere on it closes it. Its frame is drawn in characters, so the arrow is part of the line. */
const SpeechBubble: ClientModule<BubbleProps> = ({ id, width, lines, tipRight, outline, accent }, surface) => {
  const { Box, Text } = surface.elements
  const [border, arrow, tip] = bottomEdge(width, tipRight)

  surface.onPointer(event => {
    const message: UiMessage = { type: 'close', id }
    if (event.type === 'down') surface.post(message)
  })

  // The fill keeps the conversation behind from showing through the blanks.
  return (
    <Box flexDirection="column" width={width}>
      <Box flexDirection="column" width={width} backgroundColor="userMessageBackground">
        <Text color={outline}>{`╭${'─'.repeat(width - 2)}╮`}</Text>
        {lines.map((line, index) => (
          <Text>
            <Text color={outline}>{'│ '}</Text>
            <Text>{line.padEnd(width - SIDES)}</Text>
            <Text color={accent}>{index === 0 ? ' ×' : '  '}</Text>
            <Text color={outline}>{' │'}</Text>
          </Text>
        ))}
        <Text color={outline}>{border}</Text>
      </Box>
      <Text color={outline}>{arrow}</Text>
      <Text color={outline}>{tip}</Text>
    </Box>
  )
}

export default SpeechBubble
