import type { BoxProps, ButtonProps } from 'claude-code'

import { DISH_SIZE } from '../../creatures/model/creature'
import { BUBBLE_COLUMNS } from '../../text-width'
import { SIDES } from './bubble'
import type { Spacing } from './panes'
import { COLOURS } from './theme'

/** About how many pixels a column and a line of the band take. */
export const COLUMN = 7
export const LINE = 18

/** How long a picture that does not move shows its only step. Any time does. */
export const STILL_MS = 1_000

export const ICONS = { wake: '☀️', sleep: '🌙', stats: '📊', pets: '🐾', profile: '👤', settings: '⚙️', fold: '▼', unfold: '▲', takeHalf: '🥄', takeAll: '🥣', close: '✕' } as const

/** The band above the prompt. */
export const BAND = {
  /** Pixels a dot of the drawing takes. */
  dot: 2,
  /** The share of the band the pet walks over; the rest is for the buttons. */
  trackShare: 0.5,
  /** The longest track, in dots. */
  maxTrack: 240,
  /** What the widest button takes, in columns, so that a narrow panel does not break its words. */
  buttonColumns: 18,
  /** What an icon in the corner takes, and how many there are. */
  iconColumns: 3,
  icons: 2,
  /** The free columns between its three parts. */
  gaps: 2,
} as const

const BUTTON_ROW = { flexDirection: 'row', flexWrap: 'wrap', columnGap: 1, rowGap: 0.15 } as const

export const bandStyles = {
  // Stretched in so many words: beside a lone button the editor would line the columns up by their text.
  band: { flexDirection: 'row', flexWrap: 'nowrap', alignItems: 'stretch', justifyContent: 'space-between', columnGap: 1 },
  controls: { flexDirection: 'column', justifyContent: 'space-between', flexShrink: 1, flexGrow: 1, minWidth: BAND.buttonColumns },
  buttons: BUTTON_ROW,
  /** On a line of their own, under those before. */
  moreButtons: { ...BUTTON_ROW, width: '100%' },
  track: { flexDirection: 'column', justifyContent: 'flex-end', flexShrink: 0 },
  corner: { flexDirection: 'row', flexWrap: 'nowrap', flexShrink: 0 },
  icon: { flexShrink: 0, width: BAND.iconColumns },
  /** What is left of the band while it is folded. */
  folded: { flexDirection: 'row', flexWrap: 'nowrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 1 },
  foldedWords: { flexShrink: 1, flexGrow: 1, minWidth: 0 },
  foldedBowl: { flexShrink: 0 },
} as const satisfies Record<string, BoxProps>

/** Solid only when it is the thing to do; else a light outline, like the rest. */
export const feedButton = {
  wanted: { dimColor: false, variant: 'primary' },
  usual: { dimColor: true, variant: 'secondary' },
} as const satisfies Record<string, Partial<ButtonProps>>

/** The strips of blank links that lie over a picture. */
export const CLICK = {
  /** The share of a line a strip shows: its upper part, as a link is underlined lower down. */
  stripLines: 0.6,
  /** How many hard spaces surely fill a column, narrow as they are in some fonts. */
  blanks: 3,
} as const

export const clickStyles = {
  area: { flexDirection: 'column', justifyContent: 'flex-end', height: 0 },
  strip: { flexShrink: 0, height: CLICK.stripLines, overflow: 'hidden' },
} as const satisfies Record<string, BoxProps>

/** A character of the bubble in pixels. The words are stretched to it, whatever font there is. */
const CHAR = { width: 7.2, height: 16 } as const

/** The bubble, in pixels where not said otherwise. */
export const BUBBLE = {
  char: CHAR,
  /** Where a line of words stands below the middle of its row. */
  baseline: 4,
  /** Rows from the top line of the frame to the tip of the arrow, beside those of the words. */
  frameRows: 2,
  stroke: 1.2,
  /** How far the middle of the pet is from the bubble's right end where there is room, as in the terminal. */
  tipRight: 5 * CHAR.width,
  /** How wide a bubble with the longest lines is. */
  fullWidth: Math.ceil((BUBBLE_COLUMNS + SIDES) * CHAR.width),
  /** The most lines that room is kept for, on a narrow track. */
  maxRoomLines: 5,
  fontSize: 12,
  font: "'Cascadia Mono',Consolas,Menlo,'DejaVu Sans Mono',monospace",
} as const

/** The panel is as high as it needs, and takes parts of a line. */
export const PANEL_SPACING: Spacing = { parts: 0.6, stats: 0 }

/** The pictures of the card, in pixels. */
export const CARD_ART = {
  /** A star, the space to the next, its points, and how many times nearer the notches between them are than its edge. */
  star: { size: 20, gap: 4, points: 5, notch: 4.6 },
  /** The words of the card. Drawn, as the panel has one size of text; small, so that the card stays low. */
  words: { size: 12, line: 18, letter: 6.2, font: "system-ui,'Segoe UI',sans-serif" },
  /** From the middle of a line down to where its letters stand. */
  baseline: 4,
  /** Where the tastes and the bars begin, how wide `100%` is, and how high a bar is. */
  nameWidth: 88,
  percentWidth: 38,
  barHeight: 7,
} as const

/** Attributes of what is drawn on the card. What is missing is a grey that reads on light and dark. */
export const cardMarks = {
  missingBar: `fill="${COLOURS.grey}" fill-opacity=".25"`,
  factName: 'opacity=".7"',
  percent: 'text-anchor="end" font-weight="bold"',
} as const

export const cardArtStyles = {
  portrait: { flexShrink: 0 },
} as const satisfies Record<string, BoxProps>

/** Pixels a dot of a pet in the list takes. */
export const LIST_DOT = 3

/** The opening of an egg, in the dots of its sketch: on the dark that is drawn for, as its light would not be seen on a light theme. */
export const HATCH_PICTURE = {
  stage: '#16161c',
  corner: 3,
  captionAt: 99,
  captionSize: 7,
  font: BUBBLE.font,
  /** How many circles of dashes the flash is. */
  flashRings: 8,
  /** The widest it is, in pixels. */
  mostWidth: 800,
} as const

/** The egg with the place to click over it. */
export const eggPictureStyles = {
  picture: { flexDirection: 'column', flexShrink: 0 },
} as const satisfies Record<string, BoxProps>

/** Pixels the drawing of a food takes: three for each of its dots. */
export const FOOD_PICTURE = 3 * DISH_SIZE

export const menuStyles = {
  menu: { flexDirection: 'column', rowGap: 0.6 },
  heading: { flexDirection: 'column' },
  cards: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'stretch', columnGap: 1.5, rowGap: 0.5 },
  /** Four in a row where the panel has the room, else fewer. */
  card: { flexDirection: 'column', flexShrink: 0, width: 18, borderStyle: 'round', paddingX: 1, paddingY: 0.4, rowGap: 0.4 },
  food: { flexDirection: 'row', flexWrap: 'nowrap', alignItems: 'center', columnGap: 1 },
  words: { flexDirection: 'column' },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 1, rowGap: 0.4 },
} as const satisfies Record<string, BoxProps>

/** What is drawn in the panes of the desktop app, in columns. */
export const APP = {
  nameColumns: CARD_ART.nameWidth / COLUMN + 2,
  percentColumns: 6,
} as const

export const appStyles = {
  portrait: { flexShrink: 0 },
  list: { flexDirection: 'column' },
  line: { flexDirection: 'row', flexWrap: 'nowrap', alignItems: 'center' },
  name: { width: APP.nameColumns, flexShrink: 0 },
  bar: { flexShrink: 0, height: 1, alignItems: 'center' },
  percent: { width: APP.percentColumns, flexShrink: 0, justifyContent: 'flex-end' },
} as const satisfies Record<string, BoxProps>
