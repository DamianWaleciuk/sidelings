import { BUBBLE_COLUMNS, BUBBLE_LINES, columnsOf } from '../../text-width'
import { layoutBubble } from '../bubble-layout'
import { SIDES } from '../styles/bubble'
import { BUBBLE } from '../styles/panel'

const { char: CHAR, stroke: STROKE } = BUBBLE

const heightOf = (lines: number) => (lines + BUBBLE.frameRows) * CHAR.height + 2 * STROKE
/** Makes a text safe to put in a picture. */
export const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/** The room kept for a bubble on a track this wide, so that nothing moves when one opens. */
export function roomForBubble(trackWidth: number): number {
  const columns = Math.min(BUBBLE.fullWidth, trackWidth) / CHAR.width - SIDES
  return heightOf(Math.max(BUBBLE_LINES, Math.min(BUBBLE.maxRoomLines, Math.ceil((BUBBLE_LINES * BUBBLE_COLUMNS) / Math.max(1, columns)))))
}

export type PanelBubble = { source: string; left: number; width: number; height: number }

/**
 * The bubble of the terminal as a picture: the same round frame in one thin
 * line that runs down into the arrow, the same letters of one width. Its arrow
 * points at `middle`. The editor gives a picture the colour of its own text.
 */
export function drawBubble(text: string, { trackWidth, middle, outline }: { trackWidth: number; middle: number; outline: string }): PanelBubble | undefined {
  const layout = layoutBubble(text, { columns: Math.floor(trackWidth / CHAR.width), rows: Infinity })
  if (layout === undefined) return undefined

  const width = layout.width * CHAR.width
  const height = Math.max(roomForBubble(trackWidth), heightOf(layout.lines.length))
  const left = Math.max(0, Math.min(trackWidth - width, middle + BUBBLE.tipRight - width))

  // As in characters, the line runs through the middle of its cells and turns within half a cell.
  const r = CHAR.width / 2
  const [x1, x2] = [left + r, left + width - r]
  const tip = height - STROKE
  const bottom = tip - CHAR.height
  const top = bottom - (layout.lines.length + 1) * CHAR.height
  const arc = (sweep: 0 | 1, x: number, y: number) => `a${r} ${r} 0 0 ${sweep} ${x * r} ${y * r}`
  const frame = [
    `M${x1 + r} ${top}H${x2 - r}${arc(1, 1, 1)}V${bottom - r}${arc(1, -1, 1)}`,
    `H${middle + 2 * r}${arc(0, -1, 1)}V${tip - r}${arc(1, -1, 1)}${arc(1, -1, -1)}V${bottom + r}${arc(0, -1, -1)}`,
    `H${x1 + r}${arc(1, -1, -1)}V${top + r}${arc(1, 1, -1)}z`,
  ].join('')
  const words = layout.lines.map(
    (line, index) =>
      `<text x="${left + (SIDES / 2) * CHAR.width}" y="${top + (index + 1) * CHAR.height + BUBBLE.baseline}" textLength="${columnsOf(line) * CHAR.width}">${escape(line)}</text>`,
  )
  const source = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${trackWidth} ${height}">`,
    `<path d="${frame}" fill="none" stroke="${outline}" stroke-width="${STROKE}"/>`,
    `<g fill="currentColor" font-size="${BUBBLE.fontSize}" font-family="${BUBBLE.font}">${words.join('')}</g></svg>`,
  ].join('')
  return { source, left, width, height }
}
