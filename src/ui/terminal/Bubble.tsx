import type { ClientModule } from 'claude-code'

import { columnsOf } from '../../text-width'
import { bottomEdge } from '../bubble-layout'
import type { BubbleLayout } from '../bubble-layout'
import { FRAME, SIDES } from '../styles/bubble'
import { ARROW_COLUMNS, bubbleStyles } from '../styles/terminal'
import type { UiMessage } from './messages'

export type BubbleProps = BubbleLayout & {
  id: number
  /**
   * Where the arrow is: so many columns from the right edge, down to the pet under
   * the bubble; `beside`, in a column of its own on the right, to a pet there; or none.
   */
  tip?: number | 'beside'
  /** The pet's own colour, so the two read as one drawing. */
  outline: string
}

const { topLeft, topRight, bottomLeft, bottomRight, across, down } = FRAME

/** A speech bubble above the pet or beside it; a click anywhere on it closes it. Its frame is drawn in characters, so the arrow is part of the line. */
const SpeechBubble: ClientModule<BubbleProps> = ({ id, width, lines, tip, outline }, surface) => {
  const { Box, Text } = surface.elements
  const isBeside = tip === 'beside'
  const [border, arrow] = typeof tip === 'number' ? bottomEdge(width, tip) : [`${bottomLeft}${across.repeat(isBeside ? width - 1 : width - 2)}${bottomRight}`]
  const columns = isBeside ? width + ARROW_COLUMNS : width

  surface.onPointer(event => {
    const message: UiMessage = { type: 'close', id }
    if (event.type === 'down') surface.post(message)
  })

  // Hard spaces keep the conversation behind from showing through; a fill would stick out around the frame.
  return (
    <Box {...bubbleStyles.bubble} width={columns}>
      <Box {...bubbleStyles.bubble} width={columns}>
        <Text color={outline}>{`${topLeft}${across.repeat(width - 2)}${topRight}`}</Text>
        {lines.map((line, index) => (
          <Text>
            <Text color={outline}>{`${down}\u00a0`}</Text>
            <Text>{(line + ' '.repeat(width - SIDES - columnsOf(line))).replaceAll(' ', '\u00a0')}</Text>
            <Text color={outline}>{isBeside && index === lines.length - 1 ? `\u00a0${bottomLeft}${topRight}` : `\u00a0${down}`}</Text>
          </Text>
        ))}
        <Text color={outline}>{border}</Text>
      </Box>
      {arrow !== undefined && <Text color={outline}>{arrow}</Text>}
    </Box>
  )
}

export default SpeechBubble
