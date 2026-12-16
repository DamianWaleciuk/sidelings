import type { Grid, Palette } from '../creatures/model/creature'
import type { Mood } from '../../types'

export const LAMP_PALETTE: Palette = { K: '#8a8a96', Y: '#ffd75e', D: '#6b6b76' }

const LIT: Grid = [
  '.....KK.....',
  '.....KK.....',
  '....KKKK....',
  '....KKKK....',
  'Y..YYYYYY..Y',
  '..YYYYYYYY..',
  'Y.YYYYYYYY.Y',
  '..YYYYYYYY..',
  '..YYYYYYYY..',
  'Y..YYYYYY..Y',
  '.....YY.....',
  '..Y......Y..',
]

const DARK: Grid = [
  ...LIT.slice(0, 4),
  '...DDDDDD...',
  '..D......D..',
  '..D......D..',
  '..D......D..',
  '..D......D..',
  '...D....D...',
  '....DDDD....',
  '............',
]

/** The lamp over the pet while it goes to bed: first lit, then dark. */
export const LAMPS: Partial<Record<Mood, Grid>> = { bedtime: LIT, lightsOut: DARK }
