import { WIDE, columnsOf } from '../text-width'

/** With its sides, the 40 columns the terminal gives; it gives few rows, so lines are long. */
const MAX_TEXT = 36
const MIN_TEXT = 10
/** Beside the text: two borders and two blanks of padding. */
export const SIDES = 4
/** Above and below the text: two borders and the tip of the arrow. */
const ENDS = 3

export type BubbleLayout = { width: number; lines: string[] }

/** Signs that must not begin a line of Japanese: closing punctuation, small letters and the long vowel. */
const CLOSING = '、。！？」』）ーぁぃぅぇぉっゃゅょァィゥェォッャュョ'
/** What stays on one line: a wide letter, as Japanese has no blanks, or a word; with what closes it. Or the blanks between. */
const UNITS = new RegExp(`\\s+|(?:[${WIDE}]|[^\\s${WIDE}]+)[${CLOSING}]*`, 'g')

/** Breaks text between words, and inside a word only where it fills a line by itself. */
export function wrap(text: string, columns: number): string[] {
  const lines: string[] = []
  let line = ''
  let gap = ''
  for (const unit of text.trim().match(UNITS) ?? []) {
    if (unit.trim() === '') {
      gap = ' '
      continue
    }
    let rest = unit
    if (line && columnsOf(line + gap + rest) > columns) {
      lines.push(line)
      line = ''
    }
    while (columnsOf(rest) > columns) {
      lines.push(rest.slice(0, columns))
      rest = rest.slice(columns)
    }
    line = line ? line + gap + rest : rest
    gap = ''
  }
  return line ? [...lines, line] : lines
}

/** Lays a line out for the room above the pet, or answers undefined where it does not fit. */
export function layoutBubble(text: string, room: { columns: number; rows: number }): BubbleLayout | undefined {
  const columns = Math.min(MAX_TEXT, room.columns - SIDES)
  if (columns < MIN_TEXT) return undefined

  const lines = wrap(text, columns)
  if (lines.length + ENDS > room.rows) return undefined

  const longest = Math.max(MIN_TEXT, ...lines.map(columnsOf))
  return { width: longest + SIDES, lines }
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
  return [`╰${'─'.repeat(left - 1)}╮╭${'─'.repeat(tipRight - 2)}╯`, `${' '.repeat(left)}╰╯`]
}
