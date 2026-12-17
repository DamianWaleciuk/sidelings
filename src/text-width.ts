/** Characters that take two columns: Chinese, Japanese and Korean, and their punctuation. For use in a regular expression. */
export const WIDE = '\\u1100-\\u115f\\u2e80-\\u303e\\u3041-\\ua4cf\\uac00-\\ud7a3\\uf900-\\ufaff\\ufe30-\\ufe6f\\uff00-\\uff60\\uffe0-\\uffe6'

const WIDE_ONES = new RegExp(`[${WIDE}]`, 'g')

/** A blank that is part of a drawing: a plain one shows what is under it, and gives it the clicks. */
export const HARD_SPACE = '\u00a0'

/** How many columns a text takes in a terminal. */
export const columnsOf = (text: string): number => text.length + (text.match(WIDE_ONES)?.length ?? 0)

/** The longest text of a bubble. With its sides a line takes the 40 columns the terminal gives, and it gives rows for no more lines. */
export const BUBBLE_COLUMNS = 36
export const BUBBLE_LINES = 3

/** Signs that must not begin a line of Japanese: closing punctuation, small letters and the long vowel. */
const CLOSING = '、。！？」』）ーぁぃぅぇぉっゃゅょァィゥェォッャュョ'
/** What stays on one line: a wide letter, as Japanese has no blanks, or a word; with what closes it. Or the blanks between. */
const UNITS = new RegExp(`\\s+|(?:[${WIDE}]|[^\\s${WIDE}]+)[${CLOSING}]*`, 'g')

/** Breaks text between words, and inside a word only where it fills a line by itself. With less than a column of room it goes by one, as no line can be shorter. */
export function wrap(text: string, room: number): string[] {
  const columns = Math.max(1, Math.floor(room))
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
