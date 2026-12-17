import { BUBBLE_COLUMNS, columnsOf, wrap } from '../text-width'
import { BORDERS, FRAME, MIN_TEXT, SIDES, TIP_ROWS } from './styles/bubble'

export type BubbleLayout = { width: number; lines: string[] }
/** A text in pages of as many lines each, shown one after another; one page wherever there is room for all of it. */
export type PagedBubble = { width: number; pages: string[][] }

/** Lays a line out for the room there is, or answers undefined where it does not fit. */
export function layoutBubble(text: string, room: { columns: number; rows: number }): BubbleLayout | undefined {
  const columns = Math.min(BUBBLE_COLUMNS, room.columns - SIDES)
  if (columns < MIN_TEXT) return undefined

  const lines = wrap(text, columns)
  if (lines.length + BORDERS + TIP_ROWS > room.rows) return undefined

  const longest = Math.max(MIN_TEXT, ...lines.map(columnsOf))
  return { width: longest + SIDES, lines }
}

/**
 * Lays a text out between two borders, without a row for an arrow, and never cuts it: where
 * the rows are too few its lines get longer than usual, as far as there are columns, and
 * what still does not fit goes on further pages.
 */
export function pageBubble(text: string, room: { columns: number; rows: number }): PagedBubble | undefined {
  const most = Math.floor(room.rows) - BORDERS
  const widest = Math.floor(room.columns) - SIDES
  if (most < 1 || widest < MIN_TEXT) return undefined

  let columns = Math.min(BUBBLE_COLUMNS, widest)
  let lines = wrap(text, columns)
  while (lines.length > most && columns < widest) lines = wrap(text, ++columns)

  const perPage = Math.min(most, lines.length)
  const pages: string[][] = []
  for (let at = 0; at < lines.length; at += perPage) {
    const page = lines.slice(at, at + perPage)
    // As high as the others, so that nothing moves when the page turns.
    pages.push([...page, ...Array<string>(perPage - page.length).fill('')])
  }
  return { width: Math.max(MIN_TEXT, ...lines.map(columnsOf)) + SIDES, pages }
}

/** Whether a bubble goes beside the pet: only where that takes fewer pages than over its head. */
export const isBetterBeside = (over: PagedBubble | undefined, beside: PagedBubble | undefined): beside is PagedBubble =>
  beside !== undefined && (over === undefined || beside.pages.length < over.pages.length)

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
