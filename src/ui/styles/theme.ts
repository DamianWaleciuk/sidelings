import type { BoxProps, TextProps } from 'claude-code'

/** The colours that are not a creature's own. */
export const COLOURS = {
  /** Reads on light and dark, for pictures: an image knows nothing of the theme around it. */
  grey: '#8e8e99',
  /** What is missing of a stat, in characters. A colour of its own: dimmed text is hardly seen in some terminals. */
  missing: '#3f3f49',
  /** The terminal's own name for the colour of the prompt's lines. */
  floor: 'promptBorder',
} as const

/** A bubble of the desktop app: its ground and its words, both its own, so that they read on a light theme and a dark one. */
export const APP_BUBBLE = { ground: '#16161c', words: '#f4f0e2' } as const

/** The egg a creature comes from: its shell, the spots on it, and the light in its cracks, which tells nothing of who is inside. */
export const EGG = { S: '#efe3c8', D: '#b99a6b', L: '#f4f0e2' } as const

/** As an egg opens: the rays round the shadows, and the shadows. */
export const HATCH = { rays: '#6c6c7c', shadow: '#8a8a9a' } as const
/** What tells how rare a creature is, by how many stars it has: their colour everywhere, and that of the light as it hatches. The README has the same. */
export const TIERS = { 1: '#c3cbd8', 2: '#35c98e', 3: '#5aa9ff', 4: '#b07cff', 5: '#ffd257' } as const
/** The scraps that fly as a creature hatches. */
export const CONFETTI = ['#ff6b81', '#ffd257', '#35c98e', '#5aa9ff', '#b07cff'] as const

/** How words look by what they are, on every surface. The same goes for the words of buttons. */
export const LOOKS = {
  title: { bold: true },
  faint: { dimColor: true },
  quote: { italic: true, dimColor: true },
} as const satisfies Record<string, TextProps>

/** A still drawing: its lines under each other. */
export const DRAWING = { flexDirection: 'column' } as const satisfies BoxProps

/** A drawing in small boxes, which are never made narrower. */
export const DOTS = {
  drawing: { flexDirection: 'column', flexShrink: 0 },
  row: { flexDirection: 'row', flexWrap: 'nowrap', flexShrink: 0 },
  run: { flexShrink: 0, height: '100%' },
} as const satisfies Record<string, BoxProps>

/** Before what is chosen in a list. */
export const CHOSEN = '✓ '
