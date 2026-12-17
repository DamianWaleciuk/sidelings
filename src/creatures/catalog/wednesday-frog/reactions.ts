import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** Its tongue hangs out down to the ground. */
const TONGUE_OUT: HalfRows = {
  9: 'O...RRRR....',
  10: 'O...RRRR....',
  11: '.O..RRRR....',
  12: '..O.RRRR.YYY',
  13: '.O..RRRRYYYY',
  14: 'O...RRRRYYYY',
  15: '.OO..RR..YYY',
}

/** This side has let go: the eye has sunk and the leg is out. */
const SUNK: HalfRows = {
  0: '............',
  1: '............',
  2: '....OOOOO...',
  3: '..OO.....O..',
  8: 'O.........NN',
  9: 'O......NNN..',
  13: '..O.....YYYY',
  14: 'OO..OO..YYYY',
  15: 'OOOO..OO.YYY',
}

/** A calendar on a lily pad, with the middle day of the week marked. */
const CALENDAR: Grid = [
  '....H.......H...........',
  '....H.......H...........',
  'HHHHHHHHHHHHHHHHH.......',
  'HHHHHHHHHHHHHHHHH.......',
  'C               C.......',
  'C C C C HH C C CC.......',
  'C       HH      C.......',
  'C C C C HH C C CC.......',
  'C       HH      C...NN..',
  'C C C C HH C C CC.N.NN.N',
  'C       HH    CC..NNNNNN',
  'CCCCCCCCCCCCCCC....NNNN.',
  '...OOOOOOOOOOOOOOOOOOO..',
  'OOOOOOOOOOOOOOOOOOOOOOOO',
  'OOOOOOOOOOO..OOOOOOOOOOO',
  '..OOOOOOOO....OOOOOOOO..',
]

const props = {
  water: ['..UUU.....UUUU.....UUU..', 'UUUUUUU.UUUUUUUU.UUUUUUU', 'UUUUUUUUUUUUUUUUUUUUUUUU', 'UUUUUUUUUUUUUUUUUUUUUUUU'],
  bubbles: ['..UU....UU..', '..UU....UU..', '', '', 'UU....UU....', 'UU....UU....'],
  splash: ['U..U......UU......U..U..', '..U..U..........U..U....', 'U...UU..........UU...U..', '.UU..UU........UU..UU...', '..UUUUUU..UU..UUUUUU....', 'UUUUUUUUUUUUUUUUUUUUUUUU'],
  page: ['', '', 'HHHHHHHH', 'HHHHHHHH', 'CCCCCCCC', 'CC.CC.CC', 'CCCCCCCC', 'CCCCCC..'],
} satisfies Reactions['props']

/** The pad goes under, and it leaps out of the pond. */
export const REACTIONS: Reactions = {
  palette: { C: '#e9edf2', H: '#ff5a5a', U: '#4aa8e8' },
  burst: {
    palette: { W: '#ffffff', K: '#b9a4ff', G: '#8ee05a', R: '#ff6b7e', Y: '#ffe066' },
    // A fly, and a leaf of a calendar.
    bits: [['KK.KK', '.KKK.', '.KKK.', 'K.K.K'], ['R..R', 'RRRR', 'R..R', 'RRRR']],
    way: 'swirl',
    count: 5,
  },
  hurt: { left: TONGUE_OUT, right: SUNK },
  grave: CALENDAR,
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 300 },
    { isGone: true, over: [['grave', 0, 4], ['water', 0, 16]], ms: 120 },
    { isGone: true, over: [['grave', 0, 8], ['water', 0, 16]], ms: 120 },
    { isGone: true, over: [['bubbles', 6, 10], ['water', 0, 16]], ms: 220 },
    { eyes: 'left', lift: -4, over: [['water', 0, 16]], ms: 300 },
    { mouth: 'open', lift: 4, over: [['splash', 0, 14]], ms: 130 },
    { eyes: 'closed', lift: 12, over: [['splash', 0, 14, 'flip']], ms: 110 },
    { isGone: true, over: [['page', 8, 4], ['splash', 0, 16]], ms: 300 },
    { eyes: 'closed', lift: 4, over: [['page', 8, -4]], ms: 120 },
    { eyes: 'boredRight', over: [['page', 8, 0]], ms: 350 },
    { ms: 200 },
  ],
}
