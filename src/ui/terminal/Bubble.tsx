import type { ClientModule } from 'claude-code'

import { columnsOf } from '../../text-width'
import { SIDES, bottomEdge } from '../bubble-layout'
import type { BubbleLayout } from '../bubble-layout'
import type { UiMessage } from './messages'

export type BubbleProps = BubbleLayout & {
  id: number
  /** Columns from the bubble's right edge to the middle of the pet, where the arrow points. */
  tipRight: number
  /** The pet's own colour, so the two read as one drawing. */
  outline: string
}

/** A speech bubble above the pet; a click anywhere on it closes it. Its frame is drawn in characters, so the arrow is part of the line. */
const SpeechBubble: ClientModule<BubbleProps> = ({ id, width, lines, tipRight, outline }, surface) => {
  const { Box, Text } = surface.elements
  const [border, tip] = bottomEdge(width, tipRight)

  surface.onPointer(event => {
    const message: UiMessage = { type: 'close', id }
    if (event.type === 'down') surface.post(message)
  })

  // Hard spaces keep the conversation behind from showing through; a fill would stick out around the frame.
  return (
    <Box flexDirection="column" width={width}>
      <Box flexDirection="column" width={width}>
        <Text color={outline}>{`╭${'─'.repeat(width - 2)}╮`}</Text>
        {lines.map(line => (
          <Text>
            <Text color={outline}>{'│\u00a0'}</Text>
            <Text>{(line + ' '.repeat(width - SIDES - columnsOf(line))).replaceAll(' ', '\u00a0')}</Text>
            <Text color={outline}>{'\u00a0│'}</Text>
          </Text>
        ))}
        <Text color={outline}>{border}</Text>
      </Box>
      <Text color={outline}>{tip}</Text>
    </Box>
  )
}

export default SpeechBubble
