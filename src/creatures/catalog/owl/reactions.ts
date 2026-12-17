import { mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'
import { WINGS_HIGH, WINGS_WIDE } from './special'

/** A tuft bent down and the feathers on end. */
const RUFFLED: HalfRows = {
  0: '............',
  1: '............',
  2: '....DDDDDD..',
  3: 'OOOD......OO',
  4: 'OO.D......D.',
  5: '.O.D......D.',
  6: 'OO.D......D.',
  7: '.O.D......D.',
  8: 'OO..D....DNN',
  9: '.O...DDDD.NN',
  10: 'OO.........N',
  11: '.O.........N',
  12: 'OO.O........',
  13: '.OOO.OO.....',
  14: 'OO.O........',
  15: '.OOOOO..OO..',
  16: 'OO.O........',
}

/** The other tuft has sprung apart, and that disc is wide open, as if a brow went up and stuck. */
const SPRUNG: HalfRows = {
  0: 'O.O.DDDDDD..',
  1: 'OOOD......D.',
  2: '.OOD......D.',
  3: '.OOD......OO',
  4: 'OO.D......D.',
  5: 'O..D......D.',
  6: 'OO.D......D.',
  7: 'O..D......D.',
  8: 'OO..D....DNN',
  9: 'O....DDDD.NN',
  10: 'OO.........N',
  11: 'O..........N',
  12: 'OOOO........',
  13: 'OOO..OO.....',
  14: 'OOOO........',
  15: 'OO.OOO......',
}

/** A thick book on its end, with the face of the owl on the cover, its eyes shut. */
const BOOK: Grid = [
  '..KKKKKKKKKKKKKKKKKK....',
  '..KKKKKKKKKKKKKKKKKKDD..',
  '..KK              KK.D..',
  '..KK              KKDD..',
  '..KKD            DKK.D..',
  '..KKDDDDD    DDDDDKKDD..',
  '..KKD    D  D    DKK.D..',
  '..KKDDDDDD  DDDDDDKKDD..',
  '..KKD    DNND    DKK.D..',
  '..KK DDDD NN DDDD KKDD..',
  '..KK      NN      KK.D..',
  '..KK              KKDD..',
  '..KK  RR  R RRR   KK.D..',
  '..KK  R R R R R   KKDD..',
  '..KK  RR  R RRR   KK.D..',
  '..KK  R R R R     KKDD..',
  '..KK              KK.D..',
  '..KKKKKKKKKKKKKKKKKKDD..',
  '..KK DDDDDDDDDDDDDDDDD..',
  '..KKKKKKKKKKKKKKKKKK....',
]

const props = {
  high: WINGS_HIGH,
  wide: WINGS_WIDE,
  open: mirrored([
    '.DDDDDD.....',
    'D      DDD..',
    'D DDDD    DD',
    'D     DD   D',
    'D DDDD     D',
    'D     DDD  D',
    'D DDD      D',
    'DDDDDDDDDD D',
    'KKKKKKKKKKKK',
    'KKKKKKKKKKKK',
  ]),
  feather: ['..O', '.OO', 'OO.', 'O..'],
} satisfies Reactions['props']

/** Its book falls open, and it flies up out of it. */
export const REACTIONS: Reactions = {
  palette: { K: '#b5523f', R: '#ff5a5a' },
  burst: {
    palette: { Y: '#ffe27a', R: '#ff5a5a', B: '#5cb4ff', O: '#d9935a', G: '#6fd98a' },
    // A feather, a comma, and the tick of the red pen.
    bits: [['..OO', '.OOO', 'OO.O', 'OOO.', 'O...'], ['.BB', '.BB', '..B', '.B.'], ['....R', '...RR', 'R.RR.', '.RR..']],
    way: 'rain',
    count: 5,
  },
  hurt: { left: RUFFLED, right: SPRUNG, mouth: 'flat' },
  grave: BOOK,
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 300 },
    { isGone: true, over: [['grave', 2, 0]], ms: 80 },
    { isGone: true, over: [['grave', -2, 0]], ms: 80 },
    { isGone: true, over: [['open', 0, 14]], ms: 200 },
    { isGone: true, over: [['high', 0, 4], ['open', 0, 14], ['feather', 2, 4]], ms: 140 },
    { isGone: true, over: [['wide', 0, -2], ['open', 0, 14]], ms: 160 },
    { isGone: true, over: [['high', 0, -4], ['open', 0, 14]], ms: 140 },
    { isGone: true, over: [['wide', 0, -6], ['open', 0, 14]], ms: 160 },
    { isGone: true, over: [['high', 0, -4]], ms: 140 },
    { eyes: 'closed', lift: 4, over: [['feather', 2, 0], ['feather', 18, 1, 'flip']], ms: 160 },
    { eyes: 'smiling', ms: 500 },
    { ms: 200 },
  ],
}
