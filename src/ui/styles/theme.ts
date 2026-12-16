import type { BoxProps, TextProps } from 'claude-code'

/** The colours that are not a creature's own. */
export const COLOURS = {
  star: '#ffd75e',
  /** Reads on light and dark, for pictures: an image knows nothing of the theme around it. */
  grey: '#8e8e99',
  /** What is missing, of stars and of a stat, in characters. A colour of its own: dimmed text is hardly seen in some terminals. */
  missing: '#3f3f49',
  /** The terminal's own name for the colour of the prompt's lines. */
  floor: 'promptBorder',
} as const

/** How words look by what they are, on every surface. The same goes for the words of buttons. */
export const LOOKS = {
  title: { bold: true },
  faint: { dimColor: true },
  quote: { italic: true, dimColor: true },
} as const satisfies Record<string, TextProps>

/** A still drawing: its lines under each other. */
export const DRAWING = { flexDirection: 'column' } as const satisfies BoxProps

/** Before what is chosen in a list. */
export const CHOSEN = '✓ '
