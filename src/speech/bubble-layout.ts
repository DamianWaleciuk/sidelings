const MAX_TEXT = 30
const MIN_TEXT = 10
/** Beside the text: two borders, two blanks of padding, the close mark and the blank before it. */
export const SIDES = 6
/** Above and below the text: two borders and the two rows of the arrow. */
const ENDS = 4

export type BubbleLayout = { width: number; lines: string[] }

/** Breaks text between words, and inside a word only where it fills a line by itself. */
export function wrap(text: string, columns: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    let rest = word
    if (line && line.length + 1 + rest.length > columns) {
      lines.push(line)
      line = ''
    }
    while (rest.length > columns) {
      lines.push(rest.slice(0, columns))
      rest = rest.slice(columns)
    }
    line = line ? `${line} ${rest}` : rest
  }
  return line ? [...lines, line] : lines
}

/** Lays a line out for the room above the pet, or answers undefined where it does not fit. */
export function layoutBubble(text: string, room: { columns: number; rows: number }): BubbleLayout | undefined {
  const columns = Math.min(MAX_TEXT, room.columns - SIDES)
  if (columns < MIN_TEXT) return undefined

  const lines = wrap(text, columns)
  if (lines.length + ENDS > room.rows) return undefined

  const longest = Math.max(MIN_TEXT, ...lines.map(line => line.length))
  return { width: longest + SIDES, lines }
}

/**
 * The bottom border and the arrow it runs down into, as one unbroken line:
 *
 *   ╰─────╮  ╭──╯
 *         ╰╮╭╯
 *          ╰╯
 *
 * `tipRight` counts the columns from the right edge to the middle of the tip.
 */
export function bottomEdge(width: number, tipRight: number): readonly [string, string, string] {
  const left = width - tipRight - 2
  return [
    `╰${'─'.repeat(left - 1)}╮  ╭${'─'.repeat(tipRight - 3)}╯`,
    `${' '.repeat(left)}╰╮╭╯`,
    `${' '.repeat(left + 1)}╰╯`,
  ]
}
