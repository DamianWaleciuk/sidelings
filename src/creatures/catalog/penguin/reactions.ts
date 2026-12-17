import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** The bow tie has come undone on this side, the crest hangs and a flipper is flung up. */
const UNDONE: HalfRows = {
  1: '..........',
  2: '..YYYY....',
  3: 'YY........',
  4: 'Y.O.......',
  5: '..O.......',
  6: '..O.....NN',
  7: 'O.O.....NN',
  8: 'O.O......N',
  9: 'OO.O......',
  10: 'OOOO......',
  11: '.OOO......',
  12: '..OO..RRRR',
  13: '...O..RR..',
  14: '...O..RR..',
  15: '...O.RRR..',
}

/** On the other the loop is pulled up high, the crest stands in tangles and the flipper hangs. */
const TANGLED: HalfRows = {
  0: 'Y..Y..OOOO',
  1: '.YY.Y.....',
  2: 'Y.YY......',
  3: '.Y..YY....',
  11: '..OO......',
  12: '.OOORRRRRR',
  13: '.OOOR...RR',
  14: 'OO.OR...R.',
  15: 'OO.ORRRR..',
  16: 'OO.O......',
  17: 'OO.O......',
  18: 'OO.O.PPP..',
  19: '.O..PPPPOO',
}

/** The bow tie hangs askew: one side of it low, the other high. */
const TIE_LOW: HalfRows = { 12: 'OO.O......', 13: 'OO.O..R..R', 14: 'OO.O..RRRR', 15: 'OO.O..RR.R' }
const TIE_HIGH: HalfRows = { 11: '.OOO..RR..', 12: 'OO.O..RRRR', 13: 'OO.O..R..R', 14: 'OO.O......' }

/** A block of ice, and in it a cross that wears the crest and the bow tie. */
const ICE: Grid = [
  '..SSSSSSSSSSSSSSSSSS',
  '.S                SS',
  'SSSSSSSSSSSSSSSSSS.S',
  'S                S.S',
  'S Y  YYYGGYYY  Y S.S',
  'S  YYYYYGGYYYYY  S.S',
  'S Y  Y  GG  Y  Y S.S',
  'S       GG       S.S',
  'S  GGGGGGGGGGGG  S.S',
  'S  GGGGGGGGGGGG  S.S',
  'S       GG       S.S',
  'S       GG       S.S',
  'S   RRR    RRR   S.S',
  'S   RRRRRRRRRR   S.S',
  'S   RRRRRRRRRR   S.S',
  'S   RRR    RRR   S.S',
  'S                SS.',
  'S W              S..',
  'S  WW            S..',
  'SSSSSSSSSSSSSSSSSS..',
]

/** Where it cracks: so many dots of each row are on the left. */
const CRACK = [9, 8, 7, 8, 9, 10, 11, 10, 9, 8, 7, 8, 9, 10, 9, 8, 7, 8, 9, 10]

const props = {
  left: ICE.map((row, at) => row.slice(0, CRACK[at])),
  right: ICE.map((row, at) => '.'.repeat(CRACK[at] ?? 0) + row.slice(CRACK[at])),
  shard: ['...SSS', '..SSSS', '.SSSS.', 'SSSS..', 'SS....'],
  chip: ['.SS', 'SSS', 'SS.'],
} satisfies Reactions['props']

/** The ice cracks and flies apart, and it stands there with its bow tie straight. */
export const REACTIONS: Reactions = {
  palette: { G: '#9aa0b5' },
  burst: {
    palette: { W: '#eef6ff', R: '#ff5d7d', B: '#4f9dff', Y: '#ffd24a', T: '#57e0c0' },
    // A snowflake, a bow tie and a herring.
    bits: [['..W..', 'W.W.W', '.W.W.', 'W.W.W', '..W..'], ['R...R', 'RRRRR', 'RR.RR', 'R...R'], ['.BBB.B', 'B.BBB.', '.BBB.B']],
    way: 'rain',
  },
  hurt: { left: UNDONE, right: TANGLED, mouth: 'open' },
  grave: ICE,
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 300 },
    { isGone: true, over: [['grave', 2, 0]], ms: 80 },
    { isGone: true, over: [['grave', -2, 0]], ms: 80 },
    { isGone: true, over: [['left', -1, 4], ['right', 1, 4]], ms: 200 },
    { left: TIE_LOW, right: TIE_HIGH, eyes: 'closed', over: [['left', -9, 6], ['right', 9, 6]], ms: 120 },
    { left: TIE_LOW, right: TIE_HIGH, mouth: 'open', lift: 4, over: [['shard', -2, 1], ['shard', 16, 2, 'flip'], ['chip', 0, 19], ['chip', 17, 18, 'flip']], ms: 260 },
    { left: TIE_LOW, right: TIE_HIGH, eyes: 'closed', over: [['chip', 0, 5], ['chip', 17, 6, 'flip']], ms: 200 },
    { left: TIE_LOW, right: TIE_HIGH, eyes: 'left', ms: 350 },
    { eyes: 'smiling', ms: 450 },
    { ms: 200 },
  ],
}
