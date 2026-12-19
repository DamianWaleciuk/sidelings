import type { HalfRows } from '../../model/recipe'

/** The lamp on its antenna, not lit. */
export const LAMP_OFF: HalfRows = {
  0: '..........OO',
  1: '..........OO',
}

/** The screen goes dark as well: its frame is gone, and only a line of the eyes is left. */
export const SCREEN_OFF: HalfRows = {
  ...LAMP_OFF,
  5: '.O..........',
  6: '.O..........',
  7: 'OO..........',
  8: 'OO..........',
  9: 'OO..........',
  10: 'OO..........',
  11: '.O..........',
}

/** The lamp is out and has sunk, the body hangs from the neck, and a tear runs over the chin. */
export const DROOPING: HalfRows = {
  0: '............',
  1: '..........OO',
  2: '..........OO',
  10: 'OO.V.......M',
  11: '.O.V......M.',
  12: '..OOOO..OOOO',
  13: '.........O..',
  14: '.........O..',
  15: '..OOO....O..',
}
