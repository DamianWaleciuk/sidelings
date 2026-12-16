import { LONGEST_LINE } from '../../pet/question'
import { columnsOf } from '../../text-width'
import { SIDES, layoutBubble } from '../bubble-layout'

/** A character of the bubble in pixels. The words are stretched to it, whatever font there is. */
const CHAR_WIDTH = 7.2
const CHAR_HEIGHT = 16
/** Where a line of words stands below the middle of its row. */
const BASELINE = 4
/** Rows from the top line of the frame to the tip of the arrow, beside those of the words. */
const FRAME_ROWS = 2
const STROKE = 1.2
/** How far the middle of the pet is from the bubble's right end where there is room, as in the terminal. */
const TIP_RIGHT = 5 * CHAR_WIDTH
/** How wide a bubble with the longest lines is, in pixels. */
export const FULL_WIDTH = Math.ceil(40 * CHAR_WIDTH)

const FONT = "'Cascadia Mono',Consolas,Menlo,'DejaVu Sans Mono',monospace"

const heightOf = (lines: number) => (lines + FRAME_ROWS) * CHAR_HEIGHT + 2 * STROKE
/** Makes a text safe to put in a picture. */
export const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/** The room kept for a bubble on a track this wide, so that nothing moves when one opens. */
export function roomForBubble(trackWidth: number): number {
  const columns = Math.min(FULL_WIDTH, trackWidth) / CHAR_WIDTH - SIDES
  // A word that does not fit leaves a few columns of its line empty.
  return heightOf(Math.max(2, Math.min(4, Math.ceil(LONGEST_LINE / Math.max(1, columns - 4)))))
}

export type PanelBubble = { source: string; left: number; width: number; height: number }

/**
 * The bubble of the terminal as a picture: the same round frame in one thin
 * line that runs down into the arrow, the same letters of one width. Its arrow
 * points at `middle`. The editor gives a picture the colour of its own text.
 */
export function drawBubble(text: string, { trackWidth, middle, outline }: { trackWidth: number; middle: number; outline: string }): PanelBubble | undefined {
  const layout = layoutBubble(text, { columns: Math.floor(trackWidth / CHAR_WIDTH), rows: Infinity })
  if (layout === undefined) return undefined

  const width = layout.width * CHAR_WIDTH
  const height = Math.max(roomForBubble(trackWidth), heightOf(layout.lines.length))
  const left = Math.max(0, Math.min(trackWidth - width, middle + TIP_RIGHT - width))

  // As in characters, the line runs through the middle of its cells and turns within half a cell.
  const r = CHAR_WIDTH / 2
  const [x1, x2] = [left + r, left + width - r]
  const tip = height - STROKE
  const bottom = tip - CHAR_HEIGHT
  const top = bottom - (layout.lines.length + 1) * CHAR_HEIGHT
  const arc = (sweep: 0 | 1, x: number, y: number) => `a${r} ${r} 0 0 ${sweep} ${x * r} ${y * r}`
  const frame = [
    `M${x1 + r} ${top}H${x2 - r}${arc(1, 1, 1)}V${bottom - r}${arc(1, -1, 1)}`,
    `H${middle + 2 * r}${arc(0, -1, 1)}V${tip - r}${arc(1, -1, 1)}${arc(1, -1, -1)}V${bottom + r}${arc(0, -1, -1)}`,
    `H${x1 + r}${arc(1, -1, -1)}V${top + r}${arc(1, 1, -1)}z`,
  ].join('')
  const words = layout.lines.map(
    (line, index) =>
      `<text x="${left + 2 * CHAR_WIDTH}" y="${top + (index + 1) * CHAR_HEIGHT + BASELINE}" textLength="${columnsOf(line) * CHAR_WIDTH}">${escape(line)}</text>`,
  )
  const source = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${trackWidth} ${height}">`,
    `<path d="${frame}" fill="none" stroke="${outline}" stroke-width="${STROKE}"/>`,
    `<g fill="currentColor" font-size="12" font-family="${FONT}">${words.join('')}</g></svg>`,
  ].join('')
  return { source, left, width, height }
}
