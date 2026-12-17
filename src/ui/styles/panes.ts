import type { BoxProps } from 'claude-code'

/** The rows each pane asks for: the cards as many as they like best, the settings enough for the pet on top of them to have a bubble. */
export const PANE_ROWS = { card: 37, egg: 34, feed: 15, pets: 20, profile: 33, settings: 18 } as const

/** Without a colour of its own the terminal paints a pane grey. */
export const PANE_LOOK = { backgroundColor: 'transparent' } as const

/** Empty lines between the parts of the card, and between its stats. */
export type Spacing = { parts: number; stats: number }

const CARD_PADDING = 2
/** The character card. */
export const CARD = {
  columns: 96,
  /** How many rows it takes with room between its parts. With `PANE_ROWS.card` there is some between its stats too. */
  spacedRows: 32,
  /** Its border and the free columns inside it, on both sides. */
  edges: 2 * (1 + CARD_PADDING),
  gap: 2,
  /** What the tastes need beside the picture, and the picture beside them. With less they go under it. */
  factsColumns: 36,
  portraitColumns: 18,
  /** Rows beside its picture: the border, the name and stars, and the buttons. */
  otherRows: 6,
  /** How many times there is room between its parts. */
  partGaps: 4,
  /** Rows of the picture: at most, and where the tastes are under it. */
  pictureRows: { most: 21, stacked: 9 },
  /** Empty lines above and below the character, where the other parts have none. */
  characterMargin: 1,
} as const

export const cardStyles = {
  pane: { flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
  frame: { flexDirection: 'column', flexShrink: 0, borderStyle: 'round', paddingX: CARD_PADDING },
  heading: { flexDirection: 'column', alignItems: 'center' },
  who: { flexWrap: 'nowrap', columnGap: CARD.gap },
  portrait: { flexShrink: 0, justifyContent: 'center' },
  facts: { flexShrink: 1 },
  buttons: { flexDirection: 'row', columnGap: 2 },
} as const satisfies Record<string, BoxProps>

export const feedStyles = {
  pane: { flexDirection: 'column', rowGap: 1 },
  heading: { flexDirection: 'column' },
  foods: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 2, rowGap: 1 },
  food: { flexDirection: 'column' },
  buttons: { flexDirection: 'row', columnGap: 2 },
} as const satisfies Record<string, BoxProps>

const TILE_PADDING = 1
/** A creature in the list: as wide inside as the five stars of the terminal, and its stats without room between them, as there are many. */
export const TILE = { inside: 29, spacing: { parts: 0, stats: 0 } } as const satisfies { inside: number; spacing: Spacing }

export const petsStyles = {
  pane: { flexDirection: 'column', alignItems: 'center', justifyContent: 'center', rowGap: 1 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 2, rowGap: 1 },
  /** The part of a full window that scrolls, so that the buttons under it stay in sight: the host gives it the rows the rest leaves. */
  scrolled: { overflowY: 'scroll', flexShrink: 1 },
  tile: { flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', flexShrink: 0, width: TILE.inside + 2 * (1 + TILE_PADDING), borderStyle: 'round', paddingX: TILE_PADDING },
  stats: { flexDirection: 'column', width: TILE.inside },
  /** The room over the button of an egg, with the egg and its name just under it in the middle, as the tile is as high as those of pets. */
  egg: { flexDirection: 'column', flexGrow: 1, justifyContent: 'center', width: TILE.inside },
  /** The egg with its name, which moves as one: placed in the middle apart, half a row would put the name over the egg. */
  eggDrawing: { flexDirection: 'column', alignItems: 'center', flexShrink: 0, width: TILE.inside - 1 },
  /** Its name, in the middle of the tile as the egg is: `eggDrawing` is a column short of it at the left. */
  eggName: { flexDirection: 'row', justifyContent: 'center', paddingLeft: 1, width: TILE.inside - 1 },
  /**
   * The drawing of the egg within its button. The terminal keeps a column at the left of the button
   * for the focus, so the egg is in the middle of the tile where that and this are as wide as `eggDrawing`.
   */
  eggButton: { flexDirection: 'column', alignItems: 'center', width: TILE.inside - 2 },
  /** Round the button of a tile: by itself it would stand at the left edge, whatever the tile says. */
  choice: { flexDirection: 'row', justifyContent: 'center' },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 2 },
} as const satisfies Record<string, BoxProps>

/** The screen of the large egg. */
export const eggStyles = {
  pane: { flexDirection: 'column', alignItems: 'center', justifyContent: 'center', rowGap: 1 },
  still: { flexDirection: 'column', alignItems: 'center', rowGap: 1 },
  buttons: { flexDirection: 'row', justifyContent: 'center', columnGap: 2 },
} as const satisfies Record<string, BoxProps>

/** The card of the person. */
export const PROFILE = {
  /** Between its parts, where there are the rows. */
  spacing: { parts: 1, stats: 0 },
  /** The least between two columns of its tables, where there is room. */
  tableGap: 3,
  /** The least columns for the pet beside the words. With less it goes over them. */
  petColumns: 12,
  /** How many times larger than beside the prompt the pet gets at most. */
  petScale: 2,
  /** Rows beside its body: the border, the title, the level with its EXP, and the buttons. */
  otherRows: 6,
  /** How many times there is room between these. */
  partGaps: 3,
  /** And between its tables and facts. */
  wordGaps: 2,
} as const satisfies { spacing: Spacing; [size: string]: unknown }

/** What a row of a table has to spare goes between the columns. */
export const profileStyles = {
  part: { flexDirection: 'column' },
  /** What is under the level, in the middle of the rows there are. */
  body: { flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
  /** The pet beside the words, or over them where there are not the columns. */
  split: { flexDirection: 'row', flexWrap: 'nowrap', alignItems: 'center' },
  stacked: { flexDirection: 'column', alignItems: 'center' },
  underBar: { flexDirection: 'row', justifyContent: 'center' },
  row: { flexDirection: 'row', flexWrap: 'nowrap', justifyContent: 'space-between' },
  name: { flexShrink: 0 },
  amount: { flexDirection: 'row', flexShrink: 0, justifyContent: 'flex-end' },
} as const satisfies Record<string, BoxProps>

export const settingsStyles = {
  pane: { flexDirection: 'column', rowGap: 1 },
  part: { flexDirection: 'column' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 1 },
  buttons: { flexDirection: 'row', columnGap: 1 },
} as const satisfies Record<string, BoxProps>
