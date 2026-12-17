import { mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** Both wings up, for the entrance. */
const WINGS_UP: HalfRows = {
  0: 'W.....H.......',
  1: 'WW....H......H',
  2: 'WWW...HH.H..HH',
  3: 'WWWWW.HHHH..HH',
  4: 'WWWWWW..OOOOOO',
  5: 'WWWWWWOO......',
  6: 'WWWWWWO.......',
  7: 'WWWWWWO.......',
  8: 'WWWWWWO.......',
  9: 'W.WWWWO.....N.',
  10: 'W.WW.WOO......',
  11: 'W..W...O....NN',
  12: '.....OOO..NN..',
  13: '....O...O.....',
  14: '....O....OOOOO',
}

/** The horn has lost its tip and the wing hangs from its root, in rags. */
const WING_BROKEN: HalfRows = {
  0: '..............',
  1: '.............H',
  2: '..H......H..HH',
  3: '.HHH....HH..HH',
  4: '..HHHH..OOOOOO',
  6: '.....HO.......',
  7: '......O.......',
  8: '.....OO.......',
  9: '....O.......N.',
  10: '..WW.OO.......',
  11: '.WWWW..O......',
  12: 'WWWW.OOO..NNNN',
  13: 'WW..O...O.....',
  14: 'WWW.O....OOOOO',
  15: 'WWWWO.........',
  16: 'WW.O......PPPP',
  17: 'W..O.OO.......',
  18: 'WW.OO..O..PPPP',
  19: '.W..OOOOOOPPPP',
}

/** Its hoard, with the crown on the cross. */
const HOARD: Grid = mirrored([
  '........H..H',
  '........HH.H',
  '........HHHH',
  '........HHHH',
  '..........GG',
  '..........GG',
  '.....GGGGGGG',
  '.....GGGGGGG',
  '..........GG',
  '..........GG',
  '..........GG',
  '.......HHHGG',
  '......H   HH',
  '....HHH  H  ',
  '...H   HHH  ',
  '...H  H   HH',
  '.HHHHH    H ',
  'H   H HHHH  ',
  'H   HH   H  ',
  '.HHHHHHHHHHH',
])

const PILLAR: Grid = [
  '......R......R.....R........',
  '.....RR..R..RRR....RR..R....',
  '....RRR.RR..RRRR..RRR..R....',
  '....RRRRRRRRRFRRRRRRRR.RR...',
  '...RRRRFRRRRFFFRRRFFRRRRR...',
  '...RRRFFFRRFFFFFRFFFFRRR....',
  '..RRRFFFFFFFFHFFFFFFFRRRR...',
  '..RRRFFFHFFFHHHFFFHFFFRRR...',
  '...RRFFHHHFFHHHHFHHFFFRRRR..',
  '..RRFFFHHHHHHHHHHHHHFFFRRR..',
  '..RRFFHHHHHHHHHHHHHHFFFRR...',
  '.RRRFFHHHHHHHHHHHHHHHFFRRR..',
  '.RRFFFHHHHHHHHHHHHHHHFFFRRR.',
  '..RRFFHHHHHHHHHHHHHHHFFFRR..',
  '.RRRFFHHHHHHHHHHHHHHHHFFRRR.',
  '.RRFFHHHHHHHHHHHHHHHHHFFFRR.',
  'RRRFFHHHHHHHHHHHHHHHHHHFFRRR',
  'RRFFFHHHHHHHHHHHHHHHHHHFFFRR',
  'RRFFHHHHHHHHHHHHHHHHHHHHFFRR',
  'RRFFHHHHHHHHHHHHHHHHHHHHFFRR',
  'RFFFHHHHHHHHHHHHHHHHHHHHFFFR',
  'RFFHHHHHHHHHHHHHHHHHHHHHHFFR',
  'RFFHHHHHHHHHHHHHHHHHHHHHHFFR',
  'FFFHHHHHHHHHHHHHHHHHHHHHHFFF',
]

const props = {
  pillar: PILLAR,
  /** The foot of the pillar, with coins thrown out. */
  flame: PILLAR.slice(0, 12),
  coin: ['.HH.', 'HHHH', 'HHHH', '.HH.'],
  /** Put on over the spikes of its head, which the blanks take away. */
  crown: ['  H..HH..H  ', '  HH.HH.HH  ', '  HHHHHHHH  ', '  HHHHHHHH  '],
} satisfies Reactions['props']

/** Nobody buries a king for long: it comes back in a pillar of fire. */
export const REACTIONS: Reactions = {
  palette: { G: '#a9b0c0' },
  burst: {
    palette: { Y: '#ffd257', R: '#ff6a3a', G: '#35e0a0', V: '#f0608a', W: '#fff0b8' },
    // A coin with a glint, and a flame.
    bits: [['.YY.', 'Y.YY', 'Y.YY', '.YY.'], ['.R..', '.RR.', 'RRRR', '.RR.']],
    way: 'fan',
  },
  hurt: { left: WING_BROKEN, right: { ...WINGS_UP, 11: 'W..W...O......', 12: '.....OOO..NNNN' } },
  grave: HOARD,
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 300 },
    { isGone: true, over: [['grave', 2, 0]], ms: 80 },
    { isGone: true, over: [['grave', -2, 0]], ms: 80 },
    { isGone: true, over: [['grave', 0, 0], ['flame', 0, 12]], ms: 90 },
    { isGone: true, over: [['pillar', 0, 0], ['coin', 0, 4], ['coin', 24, 8]], ms: 110 },
    { isGone: true, over: [['pillar', 0, 0, 'flip'], ['coin', 2, 0], ['coin', 24, 0]], ms: 110 },
    { isGone: true, over: [['pillar', 0, 0]], ms: 110 },
    { left: WINGS_UP, right: WINGS_UP, eyes: 'closed', lift: 4, over: [['flame', 0, 12, 'flip']], ms: 130 },
    { left: WINGS_UP, right: WINGS_UP, lift: 4, over: [['flame', 0, 16]], ms: 130 },
    { left: WINGS_UP, right: WINGS_UP, lift: 4, over: [['flame', 0, 20, 'flip']], ms: 130 },
    { left: WINGS_UP, right: WINGS_UP, over: [['crown', 8, 0]], ms: 160 },
    { eyes: 'smiling', over: [['crown', 8, 4]], ms: 600 },
    { ms: 200 },
  ],
}
