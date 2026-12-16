import type { BoxProps } from 'claude-code'

/** Rows of the prompt and what is around it. */
export const ROWS = {
  /**
   * The least the prompt takes: two rules, a line of text and the footer. What floats
   * is cut there, so as many rows of the pet, its face among them, stay in sight.
   */
  prompt: 4,
  /** The line under the pet. */
  floor: 1,
  /** The rows of the prompt from its lower line up, with one line of text. */
  box: 3,
  /** The row at the top of every pet that is kept empty for a hop, and is not the pet. */
  hop: 1,
  /** What tells that Claude works: the line that moves and a tip under it. The terminal draws them over all that floats. */
  working: 2,
  /** The most that floats above the prompt, what is stacked on it included, and the share of a low window it is. */
  float: 8,
  floatShare: 1 / 3,
} as const

/** The column the arrow of a bubble beside the pet takes. */
export const ARROW_COLUMNS = 1

/** What the four foods of the menu take side by side: no narrower for the pet's sake, so that they stay in one row. */
export const PANE_CONTENT_COLUMNS = 66
/** The free column between what is in a pane and the pet. */
export const PANE_GAP = 1

/** The cell beside the prompt: one row, as the prompt cuts what is taller. */
export const CELL = { height: 1 } as const satisfies BoxProps

const FLOATING = { position: 'absolute' } as const
/** How far the floor reaches to the left of the pet: over the blank column before the cell, so that it is one line with the prompt's. */
export const FLOOR_REACH = 1
export const FLOOR_LINE = '─'

export const standingStyles = {
  bowl: { ...FLOATING, left: 0, justifyContent: 'center' },
  floor: { ...FLOATING, left: -FLOOR_REACH },
  onFloor: { ...FLOATING, left: 0 },
  pet: { ...FLOATING, bottom: 0, left: 0 },
  lamp: FLOATING,
  bubbleAbove: { ...FLOATING, right: 0 },
  /** Over the pet's head beside the prompt, where the host keeps its distance from all that is stacked on it. */
  bubbleOverHead: { ...FLOATING, anchor: 'above', right: 0 },
  bubbleBeside: { ...FLOATING, anchor: 'above' },
  overPane: { ...FLOATING, right: 0 },
} as const satisfies Record<string, BoxProps>

export const paneStyles = {
  pane: { flexDirection: 'column' },
  content: { flexDirection: 'column' },
} as const satisfies Record<string, BoxProps>

export const bubbleStyles = {
  bubble: { flexDirection: 'column' },
} as const satisfies Record<string, BoxProps>

/** A star in solid blocks: braille would leave a gap between its two lines. */
export const STAR = ['▄▄█▄▄', '▗▛▀▜▖'] as const
/** Solid, and a little lower than its line, so that bars under each other do not run together. */
export const BAR = '▆'

/** The art of the card, in columns. */
export const CARD_ART = {
  name: 14,
  percent: 5,
  gap: 2,
  /** How wide the card is inside: as its longest taste asks for, within these. */
  inside: { least: 56, most: 64 },
  /** The pet twice as large, as a window seldom has the rows for more. */
  petScale: 2,
} as const

export const cardArtStyles = {
  stars: { flexDirection: 'row', columnGap: 1 },
  star: { flexDirection: 'column' },
  list: { flexDirection: 'column' },
  line: { flexDirection: 'row', flexWrap: 'nowrap' },
  name: { width: CARD_ART.name, flexShrink: 0 },
  value: { flexShrink: 1 },
  bar: { flexDirection: 'row', flexShrink: 0 },
  percent: { width: CARD_ART.percent, flexShrink: 0, justifyContent: 'flex-end' },
} as const satisfies Record<string, BoxProps>
