import { mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** The mask has slipped down to the cheek, and the ear hangs. */
const MASK_LOW: HalfRows = {
  0: '............',
  1: '............',
  2: '.OOO..OOOOOO',
  3: 'O...OO......',
  4: '.O..........',
  5: '.O..........',
  6: '.O..........',
  7: 'O...........',
  8: 'O...........',
  9: 'O...........',
  10: 'O.........NN',
  11: '.O.........N',
  12: 'O.KKKK......',
  13: '.OKKKKKK....',
  14: '..KKKKKKK...',
  15: '...O.KKK....',
}

/** On this side it is up on the brow. */
const MASK_HIGH: HalfRows = {
  3: 'O...KKKKKK..',
  4: '.O.KKKKKKKKK',
  5: '.O.KKKKKKKKK',
  6: '.O.KKKKKK...',
  7: 'O..KKK......',
  8: 'O...........',
  9: 'O...........',
  10: 'O.........NN',
  11: '.O.........N',
  12: 'O...........',
  13: '.OOO........',
}

/** A bin bag that wears its mask, the tail hanging out, with a cross and a price tag. */
const BAG: Grid = [
  '......HH..........OOO...',
  '......HH.........OOOOO..',
  '..HHHHHHHHHHHH..OOOOOO..',
  '..HHHHHHHHHHHH..OOOOOO..',
  '......HH.....YY.KKKKKK..',
  '......HH....YYYYKKKKKK..',
  '......HH....Y  YKKKKKKK.',
  '....UU  UU..YYYY.KKKKKK.',
  '.....UUUU...YYYYOOOOOO..',
  '...UU    UU.YYYYOOOOOO..',
  '..U        UYYYYOOOOOO..',
  '.U  KKK  KKKYYYYOOOOOO..',
  'U KKKKKKKKKKKK UKKKKKK..',
  'U KK  KKKK  KK UKKKKKK..',
  'U KK  KKKK  KK UKKKKK...',
  'U  KKKK  KKKK  UKKKKK...',
  'U              UOOOO....',
  'U              UOOO.....',
  '.U            U.O.......',
  '..UUUUUUUUUUUU..........',
]

const props = {
  sack: mirrored(['UU...U..', 'U UUU UU', 'U       ', 'U       ', 'U       ', ' U      ', '  UUUUUU']),
  rag: ['.UU..UUU.UU.', 'UUUUUUUUUUUU'],
  tag: ['.YY.', 'YYYY', 'Y  Y', 'YYYY', 'YYYY', 'YYYY'],
} satisfies Reactions['props']

/** It looks out of the bag on both sides, and leaves it with the price tag still on. */
export const REACTIONS: Reactions = {
  palette: { U: '#6f86b5', H: '#a8794f' },
  burst: {
    palette: { Y: '#ffe04d', R: '#ff6a5c', G: '#5fe0e8', P: '#f58fc0', L: '#7bdc7f' },
    // A bottle cap from the side, a sparkle and a button.
    bits: [['.YYY.', 'Y...Y', 'YYYYY', 'Y.Y.Y'], ['..G..', '..G..', 'GG.GG', '..G..', '..G..'], ['.PP.', 'P.PP', 'PP.P', '.PP.']],
    way: 'swirl',
  },
  hurt: { left: MASK_LOW, right: MASK_HIGH, mouth: 'open' },
  grave: BAG,
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 300 },
    { isGone: true, over: [['grave', 2, 0]], ms: 80 },
    { isGone: true, over: [['grave', -2, 0]], ms: 80 },
    { eyes: 'left', over: [['sack', 4, 16]], ms: 350 },
    { eyes: 'right', over: [['sack', 4, 16]], ms: 350 },
    { mouth: 'open', lift: 4, over: [['tag', 0, 4], ['rag', 6, 22]], ms: 260 },
    { eyes: 'smiling', over: [['tag', 0, 8]], ms: 600 },
    { ms: 200 },
  ],
}
