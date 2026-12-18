import type { HalfRows } from '../../model/recipe'
import type { Special } from '../../model/scene'

/** The crest open like a fan. */
export const CREST_UP: HalfRows = {
  0: '..CC..CC..CC',
  1: '...CC.CC..CC',
  2: '....CCCCCCCC',
  3: '...O..CCCCCC',
}

/** The bill wide open with a tongue in it, the wings flung out into the room at the sides. */
export const SCREAM: HalfRows = {
  ...CREST_UP,
  9: '...OKK..NNNN',
  10: 'W..OKKK.N.NN',
  11: 'WWWOKK..N..N',
  12: 'WWWWWO....N.RR',
  13: 'WWWWWO....N.RR',
  14: '..WWWO....NNRR',
  15: '....WO.....NNN',
  16: '...O....PPPP',
  17: '...O..PPPPPP',
  18: '....O.NN.PPP',
  19: '.....NNNN.OO',
}

/** So full of air that the breast is round and the wings are pushed out. */
const FULL: HalfRows = {
  ...CREST_UP,
  12: '..O.........',
  13: 'WWO.........',
  14: 'WWO.........',
  15: 'WWO.........',
  16: 'WWO...PPPPPP',
  17: 'WWO.PPPPPPPP',
  18: 'WWO.NNPPPPPP',
  19: '..OONNNNOOOO',
}
const BREATH = { left: FULL, right: FULL }
export const ABUSE = { left: SCREAM, right: SCREAM }

const props = {
  // Each wipes out what is behind it, so that it can be read over the feathers.
  hash: ['  H  H  ', '  H  H  ', 'HHHHHHHH', '  H  H  ', '  H  H  ', 'HHHHHHHH', '  H  H  ', '  H  H  '],
  bang: [' SS ', ' SS ', ' SS ', ' SS ', ' SS ', '    ', ' SS ', ' SS '],
  star: ['   V    ', 'V  V  V ', ' VVVVV  ', '  VVV   ', ' VVVVV  ', 'V  V  V ', '   V    ', '        '],
} satisfies Special['props']

/** Draws a very deep breath, and lets it go as words that nobody prints. */
export const SPECIAL: Special = {
  palette: { H: '#ff5a5a', S: '#ffffff', V: '#c08bff' },
  props,
  steps: [
    { eyes: 'left', ms: 300 },
    { ...BREATH, eyes: 'closed', ms: 600 },
    { ...BREATH, eyes: 'open', ms: 300 },
    { ...ABUSE, x: 2, over: [['hash', 0, 12]], ms: 180 },
    { ...ABUSE, x: -2, over: [['star', 16, 12], ['hash', 0, 4]], ms: 180 },
    { ...ABUSE, x: 2, over: [['bang', 0, 12], ['star', 16, 4], ['hash', 0, -4]], ms: 180 },
    { ...ABUSE, x: -2, over: [['hash', 16, 12], ['bang', 0, 4], ['star', 16, -4]], ms: 180 },
    { ...ABUSE, x: 2, over: [['star', 0, 12], ['hash', 16, 4], ['bang', 0, -4]], ms: 180 },
    { ...ABUSE, x: -2, over: [['bang', 20, 12], ['star', 0, 4], ['hash', 16, -4]], ms: 180 },
    { ...ABUSE, x: 2, over: [['hash', 0, 12], ['bang', 20, 4], ['star', 0, -4]], ms: 180 },
    { ...ABUSE, x: -2, over: [['hash', 0, 4], ['bang', 20, -4]], ms: 180 },
    { over: [['hash', 0, -4]], ms: 180 },
    { eyes: 'closed', ms: 400 },
    { eyes: 'smiling', ms: 800 },
  ],
}
