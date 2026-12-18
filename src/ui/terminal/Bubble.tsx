import type { ClientModule } from 'claude-code'

import { columnsOf } from '../../text-width'
import { bottomEdge, markPage } from '../bubble-layout'
import type { PagedBubble } from '../bubble-layout'
import { FRAME, PAGE_MS, SIDES } from '../styles/bubble'
import { CELL_WIDTH } from '../../creatures/model/paint'
import { drawBoxes } from '../grid'
import { ARROWS, ARROW_COLUMNS, boxedStyles, bubbleStyles } from '../styles/terminal'
import { APP_BUBBLE } from '../styles/theme'
import type { UiMessage } from './messages'

export type BubbleProps = PagedBubble & {
  id: number
  /**
   * Where the arrow is: so many columns from the right edge, down to the pet under
   * the bubble; or `beside`, in a column of its own on the right, to a pet there.
   */
  tip: number | 'beside'
  /** The pet's own colour, so the two read as one drawing. */
  outline: string
  /** Whether its frame is the app's own, not characters, which the font of the desktop app draws in other widths. */
  isBoxed?: boolean
}

/** The page that shows, of how many, and how long each stays. */
type Turning = { id: number; count: number; ms: number; page: number }

const { topLeft, topRight, bottomLeft, bottomRight, across, down } = FRAME

/** A speech bubble above the pet or beside it; a click anywhere on it closes it. A text too long for the room turns its pages by itself, round and round, with a dot for each in the border. Its frame is drawn in characters, so the arrow is part of the line. */
const SpeechBubble: ClientModule<BubbleProps, Turning> = ({ id, width, pages, tip, outline, isBoxed = false }, surface) => {
  const { Box, Text } = surface.elements
  const isBeside = tip === 'beside'
  const [border, arrow] = typeof tip === 'number' ? bottomEdge(width, tip) : [`${bottomLeft}${across.repeat(isBeside ? width - 1 : width - 2)}${bottomRight}`]
  const columns = isBeside ? width + ARROW_COLUMNS : width

  surface.onPointer(event => {
    const message: UiMessage = { type: 'close', id }
    if (event.type === 'down') surface.post(message)
  })

  const turning = surface.state
  if (turning === undefined) {
    let shown = ''
    let heldMs = 0
    surface.every(PAGE_MS, () => {
      const now = surface.state
      if (now === undefined || now.count < 2) return
      const page = `${now.id}:${now.page}`
      heldMs = page === shown ? heldMs + PAGE_MS : PAGE_MS
      shown = page
      if (heldMs >= now.ms) surface.setState({ ...now, page: (now.page + 1) % now.count })
    })
  }
  const count = pages.length
  const ms = PAGE_MS * (1 + (pages[0]?.length ?? 0))
  const isCurrent = turning?.id === id && turning.count === count && turning.ms === ms
  if (!isCurrent) surface.setState({ id, count, ms, page: 0 })
  const page = isCurrent ? turning.page : 0
  const lines = pages[page] ?? []

  if (isBoxed) {
    const marks = markPage(FRAME.across.repeat(count + 1) + bottomRight, page, count).slice(0, count)
    return (
      <Box {...(isBeside ? boxedStyles.beside : boxedStyles.over)}>
        <Box {...boxedStyles.frame} borderColor={outline}>
          {lines.map(line => (
            <Text color={APP_BUBBLE.words}>{line === '' ? '\u00a0' : line}</Text>
          ))}
        </Box>
        <Box {...(isBeside ? boxedStyles.level : boxedStyles.foot)} marginRight={typeof tip === 'number' ? Math.max(0, tip - ARROWS.down[0].length / CELL_WIDTH / 2) : 0}>
          {count > 1 && !isBeside && <Text color={outline}>{marks}</Text>}
          {drawBoxes(surface.elements, isBeside ? ARROWS.right : ARROWS.down, { X: outline })}
        </Box>
      </Box>
    )
  }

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
        <Text color={outline}>{markPage(border, page, count)}</Text>
      </Box>
      {arrow !== undefined && <Text color={outline}>{arrow}</Text>}
    </Box>
  )
}

export default SpeechBubble
