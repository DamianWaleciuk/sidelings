import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** This side has gone limp and lies in folds, one cup of the headphones has slipped, and the bill is askew. */
const LEAKING: HalfRows = {
  0: '..........',
  1: '.....HHHHH',
  2: '...HH.....',
  3: '..H.......',
  4: '..O.......',
  5: '..O.......',
  6: '..O.......',
  7: '..O.......',
  8: 'HHO.N..NNN',
  9: 'HHO.NNNNNN',
  10: 'HHO...NNNN',
  11: 'HHO.......',
  12: '.OOOOOOOOO',
  13: 'O..OOOOOOO',
  14: '.OO..OOOOO',
  15: 'O..OOOOOOO',
}

/** The other side is dented at the top, and air hisses out of a hole. */
const DENTED: HalfRows = {
  0: '..........',
  1: '..........',
  2: '...HHH....',
  3: '..H...HH..',
  4: 'HHO.....HH',
  8: '..O......N',
  9: '..OO..NNNN',
  10: '...O.NNNNN',
  11: '...O..NNN.',
  12: 'SS.OOOOOOO',
  13: '..OO..OOOO',
  14: 'SS.OOOOOOO',
  15: '...OOOOOOO',
}

/** A question mark for a cross, over its bathtub. */
const BATHTUB: Grid = [
  '....NNNNNN..........',
  '...NNNNNNNN.........',
  '...NN....NN.........',
  '........NNN.........',
  '......NNNN......GG..',
  '......NN......GGGGGG',
  '..............GG..GG',
  '......NN..........GG',
  'WWWWWWWWWWWWWWWWWWWW',
  'WWWWWWWWWWWWWWWWWWWW',
  '.WW              WW.',
  '.WW              WW.',
  '.WW              WW.',
  '..WWWWWWWWWWWWWWWW..',
  '...WW..........WW...',
  '..WW............WW..',
]

const props = {
  tub: BATHTUB.slice(8),
  // With blanks, so that the body does not show under it.
  fullTub: BATHTUB.slice(8).map(row => row.replaceAll('.', ' ')),
  mark: BATHTUB.slice(0, 8).map(row => row.slice(0, 12)),
  tap: BATHTUB.slice(4, 8).map(row => row.slice(14)),
  splash: ['..S....S....S....S..', 'S....S...SS...S....S', '.SS.SSS.SSSS.SSS.SS.', 'SSSSSSSSSSSSSSSSSSSS'],
  jet: [
    'SS...SSSSSSSSSS...SS',
    '...SSSSSSSSSSSSSS...',
    '.SSSS.SSSSSSSS.SSSS.',
    'SS..S..SSSSSS..S..SS',
    'S......SSSSSS......S',
    '.......SSSSSS.......',
    '.S.....SSSSSS.....S.',
    '.......SSSSSS.......',
    'SS.....SSSSSS.....SS',
    '.......SSSSSS.......',
    '......SSSSSSSS......',
    '......SSSSSSSS......',
  ],
} satisfies Reactions['props']

/** Water comes back up the drain, and the duck with it. */
export const REACTIONS: Reactions = {
  palette: { G: '#a9b0c0' },
  burst: {
    palette: { Y: '#fff0a0', S: '#5cc8ff', N: '#ff8a3c', P: '#ff8fc0', G: '#7be0b0' },
    // A question mark, and a drop.
    bits: [['NNNN.', 'NN.NN', '..NN.', '.NN..', '.....', '.NN..'], ['..S.', '.SS.', 'S.SS', 'SSSS', '.SS.']],
    way: 'fan',
  },
  hurt: { left: LEAKING, right: DENTED },
  grave: BATHTUB,
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 350 },
    { isGone: true, over: [['mark', 2, 4], ['tap', 14, 8], ['tub', 0, 12]], ms: 100 },
    { isGone: true, over: [['mark', -2, 4], ['tap', 14, 8], ['tub', 0, 12]], ms: 100 },
    { isGone: true, over: [['mark', 4, 0], ['splash', 0, 8], ['tub', 0, 12]], ms: 130 },
    { isGone: true, over: [['jet', 0, 0], ['tub', 0, 12]], ms: 130 },
    { eyes: 'closed', lift: 4, over: [['splash', 0, 16]], ms: 130 },
    { mouth: 'open', lift: 4, over: [['splash', 0, 16, 'flip']], ms: 250 },
    { eyes: 'closed', over: [['splash', 0, 8], ['fullTub', 0, 12]], ms: 130 },
    { eyes: 'smiling', over: [['fullTub', 0, 12]], ms: 550 },
    { ms: 200 },
  ],
}
