/** The fewest columns a bubble leaves for its words, however short they are. */
export const MIN_TEXT = 10
/** Beside the text: two borders and two blanks of padding. */
export const SIDES = 4
/** Above and below the text: two borders. */
export const BORDERS = 2
/** The tip of the arrow under the bubble. */
export const TIP_ROWS = 1
/** Where the end of the text was cut. */
export const CUT = '…'

/** The round frame in characters. */
export const FRAME = { topLeft: '╭', topRight: '╮', bottomLeft: '╰', bottomRight: '╯', across: '─', down: '│' } as const
