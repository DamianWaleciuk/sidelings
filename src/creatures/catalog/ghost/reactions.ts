import { layProps, mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** Its hem in shreds, other ones on each side, and a hand hanging down. */
const SHREDS_LEFT: HalfRows = {
  10: '...O........',
  11: '.OOO......NN',
  12: 'O...O....N..',
  13: 'O.O.O.......',
  14: '.OO.O..O....',
  15: '...O..O.....',
  16: '..O..O..O.O.',
  17: '..O.O....O..',
  18: '.O.O........',
  19: '.OO.........',
}
const SHREDS_RIGHT: HalfRows = {
  14: '...O..OO....',
  15: '..O..O......',
  16: '..OO..OO...O',
  17: '....O.....O.',
  18: '....OO...O..',
  19: '......OOO...',
}

/** See-through: only some dots of its outline. */
const FAINT: HalfRows = {
  0: '.........O.O',
  1: '.......O....',
  2: '............',
  3: '.....O......',
  4: '........O...',
  5: '....O..O....',
  6: '.....O......',
  7: '...O........',
  8: '............',
  9: '...O........',
  10: '.O..........',
  11: 'O.........N.',
  12: '..O......N..',
  13: 'O...........',
  14: '...O........',
  15: '............',
  16: '.O...O.O...O',
  17: '..O.....O...',
}

/** A plain cross in the grass. */
const CROSS: Grid = mirrored([
  ...Array<string>(4).fill('..........GG'),
  ...Array<string>(4).fill('GGGGGGGGGGGG'),
  ...Array<string>(9).fill('..........GG'),
  'V..V......GG',
  'VV.VV.V..VGG',
  'VVVVVVVVVVVV',
])

/** Its own sheet with nobody in it, brows, frown and all. */
const SHEET: Grid = mirrored([
  '..OOOOOO',
  '.O      ',
  'O       ',
  'O    OO ',
  'O  OO   ',
  'O       ',
  'O  OOO  ',
  'O       ',
  'O     NN',
  'O    N  ',
  'O       ',
  'O  OO  O',
  '.OO..OO.',
])

const CANDLE: Grid = ['.F', 'FF', 'FF', 'WW', 'WW', 'WW', 'WW']

const props = { cross: CROSS, sheet: SHEET, candle: CANDLE } satisfies Reactions['props']

/** Its sheet hangs on a cross. It flies off, and the ghost comes back through the cross, see-through first. */
export const REACTIONS: Reactions = {
  palette: { G: '#9aa0b5', F: '#ffc857', V: '#5fa860' },
  burst: {
    palette: { F: '#ffe08a', R: '#ff8fb0', V: '#8fe8d0', L: '#b79ae0' },
    // A heart, and a tiny ghost.
    bits: [['RR.RR', 'RRRRR', '.RRR.', '..R..'], ['.VVV.', 'V.V.V', 'VVVVV', 'V.V.V']],
    way: 'swirl',
  },
  hurt: { left: SHREDS_LEFT, right: SHREDS_RIGHT, mouth: 'sad' },
  grave: layProps(CROSS, props, [['sheet', 4, 3], ['candle', 2, 13]]),
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 350 },
    { isGone: true, over: [['cross', 0, 4], ['sheet', 4, 5], ['candle', 2, 17]], ms: 120 },
    { isGone: true, over: [['cross', 0, 4], ['sheet', 4, 1], ['candle', 2, 17]], ms: 120 },
    { left: FAINT, right: FAINT, eyes: 'closed', behind: [['cross', 0, 4], ['candle', 2, 17]], ms: 250 },
    { left: FAINT, right: FAINT, lift: 4, behind: [['cross', 0, 8]], ms: 200 },
    { mouth: 'open', lift: 4, ms: 250 },
    { eyes: 'smiling', mouth: 'open', lift: 4, ms: 300 },
    { eyes: 'smiling', ms: 300 },
    { ms: 200 },
  ],
}
