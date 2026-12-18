/** The fewest columns a bubble leaves for its words, however short they are. */
export const MIN_TEXT = 10
/** Beside the text: two borders and two blanks of padding. */
export const SIDES = 4
/** Above and below the text: two borders. */
export const BORDERS = 2
/** The tip of the arrow under the bubble. */
export const TIP_ROWS = 1
/** How long a page of a text too long for the room stays: a second to find it, and one for each of its lines. */
export const PAGE_MS = 1_000
/** A dot for each page in the bottom border, that of the one that shows full. */
export const PAGE_DOTS = { shown: '●', other: '○' } as const

/** The round frame in characters. */
export const FRAME = { topLeft: '╭', topRight: '╮', bottomLeft: '╰', bottomRight: '╯', across: '─', down: '│' } as const
