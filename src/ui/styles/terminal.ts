import type { BoxProps } from 'claude-code'

import { BURST_HEIGHT } from '../../click-rules'
import { CELL_HEIGHT } from '../../creatures/model/paint'
import { APP_BUBBLE } from './theme'

/** Rows of the prompt and what is around it. */
export const ROWS = {
  /**
   * The least the prompt takes: two rules, a line of text and the footer. What floats
   * is cut there, so as many rows of the pet, its face among them, stay in sight.
   */
  prompt: 4,
  /** The line under the pet. */
  floor: 1,
  /** What is in the bowl, under that line. */
  bowl: 1,
  /** The rows of the prompt from its lower line up, with one line of text. */
  box: 3,
  /** How high the prompt's lower line is looked for: over any status line, list of agents and other mods. */
  level: 24,
  /** The row at the top of every pet that is kept empty for a hop, and is not the pet. */
  hop: 1,
  /** What a burst goes up over the pet. */
  burst: BURST_HEIGHT / CELL_HEIGHT,
  /** The most that floats above the prompt, what is stacked on it included, and the share of a low window it is. */
  float: 8,
  floatShare: 1 / 3,
} as const

/** The column the arrow of a bubble beside the pet takes. */
export const ARROW_COLUMNS = 1
/** The rows from the foot of that bubble up to its arrow, which the pet must reach to be pointed at. */
export const ARROW_REACH = 2

/** What floats beside the prompt has this many columns, however wide the window is; lines of the terminal drawn by us end left of them. */
export const FLOAT_COLUMNS = 40
/** The columns the terminal keeps for the prompt: with fewer left for the pet it is not drawn. */
export const PROMPT_COLUMNS = 61

/** Before a prompt, as the terminal has it. */
export const PROMPT_SIGN = '❯ '
/** A prompt that waits, in the terminal's own colour for prompts. */
export const queuedStyles = {
  row: { marginTop: 1, paddingRight: FLOAT_COLUMNS },
  prompt: { flexDirection: 'row', flexGrow: 1, backgroundColor: 'userMessageBackground' },
  sign: { flexShrink: 0 },
  text: { flexShrink: 1 },
} as const satisfies Record<string, BoxProps>

/** What the four foods of the menu take side by side: no narrower for the pet's sake, so that they stay in one row. */
export const PANE_CONTENT_COLUMNS = 66
/** The free column between what is in a pane and the pet. */
export const PANE_GAP = 1

/** The cell beside the prompt: one row, as the prompt cuts what is taller. */
export const CELL = { height: 1 } as const satisfies BoxProps

/** The free columns beside the pet; on the left the terminal leaves one more before the prompt's lines. With more than these five the widest pets would lose them in a window of 80 columns. */
export const PET_MARGIN = { left: 4, right: 1 } as const

const FLOATING = { position: 'absolute' } as const
/** How far the floor reaches to the left of the pet: over the blank column before the cell, so that it is one line with the prompt's. */
export const FLOOR_REACH = 1
export const FLOOR_LINE = '─'

export const standingStyles = {
  /** Over the last column of the prompt's lines, past the blank one. */
  level: { ...FLOATING, bottom: 0, left: -FLOOR_REACH - 1 },
  bowl: { ...FLOATING, justifyContent: 'center' },
  floor: { ...FLOATING, left: -FLOOR_REACH },
  onFloor: FLOATING,
  /** The cell of the pet from the prompt's upper line down, under all that stands in it. */
  ground: { ...FLOATING, bottom: 0, left: 0 },
  pet: { ...FLOATING, bottom: 0, left: 0 },
  lamp: FLOATING,
  /** Counted from the window's own corner. */
  sky: FLOATING,
  bubbleAbove: { ...FLOATING, right: 0 },
  /** Over the pet's head beside the prompt, where the host keeps its distance from all that is stacked on it. */
  bubbleOverHead: { ...FLOATING, anchor: 'above', right: 0 },
  bubbleBeside: { ...FLOATING, anchor: 'above' },
  /** All the room for bubbles. */
  lookout: { ...FLOATING, anchor: 'above', right: 0, bottom: 0 },
  overPane: { ...FLOATING, right: PET_MARGIN.right },
} as const satisfies Record<string, BoxProps>

/**
 * The drawing stands at the foot of its region. The host may lay the region out higher
 * or lower a frame before it is drawn anew, as a burst begins or ends, and from the top
 * the pet would jump then.
 */
export const petStyles = {
  region: { flexDirection: 'column', justifyContent: 'flex-end', height: '100%' },
  drawing: { flexShrink: 0 },
  /**
   * Over all of the pet in the desktop app, which beside the message box gives a click only
   * to what has a ground or words, and the pet is mostly outline. Nobody sees this colour, but
   * the app takes it for a ground, as it does not one that is fully clear.
   */
  hearing: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#00000001' },
} as const satisfies Record<string, BoxProps>

/** Lines in the middle of their region. */
export const shieldStyles = {
  lines: { flexDirection: 'column', alignItems: 'center', width: '100%' },
} as const satisfies Record<string, BoxProps>

export const paneStyles = {
  pane: { flexDirection: 'column' },
  content: { flexDirection: 'column' },
} as const satisfies Record<string, BoxProps>

export const bubbleStyles = {
  bubble: { flexDirection: 'column' },
} as const satisfies Record<string, BoxProps>

/** Columns the words of a bubble in the desktop app may be wider than the cells they are counted in, with its border. */
export const BOXED_SPARE = 6
/** The arrow of such a bubble, in dots. */
export const ARROWS = { down: ['XXXXXX', '.XXXX.', '..XX..', '......'], right: ['X.', 'XX', 'XX', 'X.'] } as const
/** That bubble is as wide as its words, at the right end of its region. */
export const boxedStyles = {
  over: { flexDirection: 'column', alignItems: 'flex-end', width: '100%' },
  beside: { flexDirection: 'row', flexWrap: 'nowrap', justifyContent: 'flex-end', alignItems: 'flex-end', width: '100%' },
  frame: { flexDirection: 'column', flexShrink: 0, borderStyle: 'round', paddingX: 1, backgroundColor: APP_BUBBLE.ground },
  foot: { flexDirection: 'row', flexWrap: 'nowrap', columnGap: 1, flexShrink: 0 },
  level: { flexShrink: 0, marginBottom: 1 },
} as const satisfies Record<string, BoxProps>

/** The hatching over the window, in characters: no larger than this, and twice as large a pet from `large` on. */
export const HATCH_SIZE = { most: { columns: 120, rows: 36 }, large: { columns: 70, rows: 26 }, least: { columns: 20, rows: 8 }, buttonRows: 2 } as const
/** Its words: so many rows under the floor. */
export const HATCH_CAPTION_ROW = 2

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
