import { BUBBLE_COLUMNS, columnsOf, wrap } from '../text-width'
import { BORDERS, CUT, FRAME, MIN_TEXT, SIDES, TIP_ROWS } from './styles/bubble'

export type BubbleLayout = { width: number; lines: string[] }

/** Lays a line out for the room there is, or answers undefined where it does not fit. */
export function layoutBubble(text: string, room: { columns: number; rows: number }): BubbleLayout | undefined {
  const columns = Math.min(BUBBLE_COLUMNS, room.columns - SIDES)
  if (columns < MIN_TEXT) return undefined

  const lines = wrap(text, columns)
  if (lines.length + BORDERS + TIP_ROWS > room.rows) return undefined

  const longest = Math.max(MIN_TEXT, ...lines.map(columnsOf))
  return { width: longest + SIDES, lines }
}

/** Lays a line out between two borders, without a row for an arrow, and cuts the end of the text where the rows are too few. */
export function cutBubble(text: string, room: { columns: number; rows: number }): BubbleLayout | undefined {
  const whole = layoutBubble(text, { columns: room.columns, rows: Infinity })
  const most = room.rows - BORDERS
  if (whole === undefined || most < 1) return undefined
  const { width, lines } = whole
  if (lines.length <= most) return whole

  let last = lines[most - 1] ?? ''
  while (columnsOf(`${last}${CUT}`) > width - SIDES) last = last.slice(0, -1)
  return { width, lines: [...lines.slice(0, most - 1), `${last}${CUT}`] }
}

/** Whether the end of the text was cut. */
export const isCut = ({ lines }: BubbleLayout): boolean => lines.at(-1)?.endsWith(CUT) === true

/** As `layoutBubble`, but where the room is too small the arrow goes first, and then the end of the text. */
export function squeezeBubble(text: string, room: { columns: number; rows: number }): (BubbleLayout & { hasTip: boolean }) | undefined {
  const whole = layoutBubble(text, room)
  if (whole) return { ...whole, hasTip: true }
  const cut = cutBubble(text, room)
  return cut && { ...cut, hasTip: false }
}

/**
 * The bottom border and the arrow it runs down into, as one unbroken line:
 *
 *   ╰──────╮╭───╯
 *          ╰╯
 *
 * `tipRight` counts the columns from the right edge to the middle of the tip.
 */
export function bottomEdge(width: number, tipRight: number): readonly [string, string] {
  const left = width - tipRight - 1
  const { topLeft, topRight, bottomLeft, bottomRight, across } = FRAME
  return [
    `${bottomLeft}${across.repeat(left - 1)}${topRight}${topLeft}${across.repeat(tipRight - 2)}${bottomRight}`,
    `${' '.repeat(left)}${bottomLeft}${bottomRight}`,
  ]
}
