import { lay, mirrored } from '../../model/scene'
import { PROPS, TUCKED } from './special'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** All three gills hang limp, down to the hands. */
const LIMP: HalfRows = {
  0: '..............',
  1: '.........OOOOO',
  2: '......OOO.....',
  3: '..PPOO........',
  4: '.PP.O.........',
  5: 'P..PO.........',
  6: 'P.P.O.........',
  7: 'P.P.O.....N...',
  8: 'P.P.O......NNN',
  9: 'P.P.PO........',
  10: 'P.P.P.OOO.....',
  11: 'PPP.P...O.....',
  12: '.P..POOOO.....',
}

/** And on this side one is bent like a drinking straw, and the rest stand on end. */
const BENT: HalfRows = {
  0: 'PPPPP.........',
  1: '....PP...OOOOO',
  2: 'P....POOO.....',
  3: 'PP..OO........',
  4: '.PP.O.........',
  5: '..PPO.........',
  6: '....O.........',
  7: '....O.....N...',
  8: 'PPPPO......NNN',
  9: 'P....O........',
  10: 'P.....OOO.....',
}

/** Round as a ball, to fit in a bubble. One dot up, its mouth and its chin are in different characters. */
const CURLED: HalfRows = { ...TUCKED, 11: '.........OOOOO', 12: '..............', 13: '..............' }

const LID: Grid = mirrored([
  '.............K',
  '...........KKK',
  '.............K',
  '.....KKKKKKKKK',
])

/** A jar with its gills still on, and its best sticker. */
const JAR: Grid = lay(
  mirrored([
    'P.P...S.......',
    '.PP.SS.......Y',
    'PP.PS.......YY',
    '...PS....YYYYY',
    'PP.PS.....YYYY',
    '.PPPS......YYY',
    'P...S.....YYYY',
    'PP.PS.....YY..',
    '.PPPS.........',
    'P..PS.........',
    '....SS........',
    '.....SSSSSSSSS',
  ]),
  ['.V', 'V.', 'V.', '..', 'V.'],
  6,
  2,
)

/** The bubble wobbles as it floats. */
const WIDE: Grid = mirrored([
  '',
  '.......SSSSSSS',
  '....SSS.......',
  '..SS..........',
  '.S............',
  '.S............',
  ...Array<string>(8).fill('S.............'),
  '.S............',
  '.S............',
  '..SS..........',
  '....SSS.......',
  '.......SSSSSSS',
])
const TALL: Grid = mirrored([
  '..........SSSS',
  '.......SSS....',
  '.....SS.......',
  '....S.........',
  '...S..........',
  '..S...........',
  ...Array<string>(8).fill('..S...........'),
  '..S...........',
  '...S..........',
  '....S.........',
  '.....SS.......',
  '.......SSS....',
  '..........SSSS',
])

const props = {
  ...PROPS,
  lid: LID,
  jar: JAR,
  wide: WIDE,
  tall: TALL,
  star: ['..YY..', 'YYYYYY', '.YYYY.', '.Y..Y.'],
} satisfies Reactions['props']

/** A bubble grows out of its jar, with it inside. */
export const REACTIONS: Reactions = {
  palette: { K: '#c08a5a', Y: '#ffd84a' },
  burst: {
    palette: { Y: '#ffe27a', B: '#6ccff0', P: '#ff5f93', G: '#8fe08a', V: '#b79af5' },
    bits: [['.BBB.', 'B...B', 'B...B', '.BBB.'], ['..Y..', 'YYYYY', '.YYY.', 'YY.YY']],
    way: 'float',
  },
  hurt: { left: LIMP, right: BENT },
  grave: [...LID, ...JAR],
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 300 },
    { isGone: true, over: [['grave', 2, 0]], ms: 80 },
    { isGone: true, over: [['grave', -2, 0]], ms: 80 },
    { isGone: true, over: [['jar', 0, 8], ['lid', 0, 0], ['mid', 12, 5]], ms: 120 },
    { isGone: true, over: [['jar', 0, 8], ['lid', 4, -2], ['big', 11, 2]], ms: 120 },
    { left: CURLED, right: CURLED, eyes: 'closed', lift: 1, over: [['tall', 0, 0]], ms: 160 },
    { left: CURLED, right: CURLED, eyes: 'closed', lift: 1, over: [['wide', 0, 0]], ms: 160 },
    { left: CURLED, right: CURLED, eyes: 'closed', lift: 1, over: [['tall', 0, 0]], ms: 160 },
    { left: CURLED, right: CURLED, eyes: 'closed', lift: 1, over: [['wide', 0, 0]], ms: 260 },
    { eyes: 'closed', lift: 4, over: [['pop', 0, 0], ['star', 0, 4], ['star', 22, 8]], ms: 120 },
    { eyes: 'smiling', mouth: 'open', lift: 4, over: [['star', 0, 12]], ms: 160 },
    { eyes: 'smiling', mouth: 'open', over: [['star', 11, 4]], ms: 500 },
    { ms: 200 },
  ],
}
