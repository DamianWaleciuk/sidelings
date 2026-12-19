import { layProps, mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'
import { props as scenery } from './special'

/** Its long neck has a sharp bend to the left, its head feathers are on end. */
const BENT_LEFT: HalfRows = {
  0: '...O....OOOO',
  1: '....O.OO....',
  2: '..OO.O..OO..',
  10: '.......O..NN',
  11: '......O.....',
  12: '.....O......',
  13: '....O.......',
  14: '...O........',
  15: '....O.......',
  16: '.....O......',
  17: '..OOOO......',
  18: 'OO....NNN...',
  19: 'OOOOOONNNNOO',
}
/** The other side of the bend, and feathers it has lost. */
const BENT_RIGHT: HalfRows = {
  0: '.O......OOOO',
  1: '..OO..OO....',
  10: '.......O..NN',
  11: '.......O....',
  12: '.OO.....O...',
  13: 'OO.......O..',
  14: '.........O..',
  15: '.....OOOO...',
  16: '..OOO.......',
  17: '.OO.........',
  18: 'OO....NNN...',
  19: 'OOOOOONNNNOO',
}
const WINGS_UP: HalfRows = {
  5: 'OO...O......',
  6: 'O.OO.O....NN',
  7: 'O...OO....NN',
  8: '.O....O.NNNN',
  9: '.O.....ONNNN',
  10: '..O....O..NN',
  11: '..O....O....',
  12: '...O...O....',
  13: '...O...O....',
  14: '....OOOO....',
  15: '....O.......',
  16: '....O.......',
  17: '....O.......',
  18: '....O.NNN...',
  19: '.....NNNNOOO',
}

const MOUND: Grid = mirrored([
  '........GGGG',
  '.....GGG    ',
  '...GG       ',
  '..G         ',
  '.G    GG    ',
  'G         G ',
  'G  GG       ',
  'GGGGGGGGGGGG',
])

const props = {
  ...scenery,
  mound: MOUND,
  /** The knife, point down: its guard makes a cross of it. */
  stuck: ['...KK...', '..KKKK..', '..KKKK..', '..KKKK..', 'SSSSSSSS', 'SSSSSSSS', '..SSSS..', '..SSSS..', '..SSSS..', '..SSSS..', '..SSSS..', '..SSSS..'],
  foot: ['N..NN..N', 'NN.NN.NN', 'NNNNNNNN', 'NNNNNNNN', '.NNNNNN.', '..NNNN..', '...NN...', '...NN...', '...NN...'],
  clods: ['G...........GG..........', 'GG..................GG..', '....G.........G.....GG..', '...GG...................', '...................G....', '.GG...................GG', '.GG.....................'],
} satisfies Reactions['props']

/** Buried head first, as its feet tell. The neck comes out again, and it has the knife. */
export const REACTIONS: Reactions = {
  palette: { G: '#8f7a5c' },
  burst: {
    palette: { W: '#ffffff', B: '#ffb347', R: '#ff5d73', L: '#5cc8ff', G: '#8fd460' },
    // A feather, a slice of bread, and somebody's sock.
    bits: [['..WW', '.W.W', 'WW.W', 'WWW.', 'W...'], ['BBBBB', 'B...B', '.B.B.', '.BBB.'], ['RR..', 'RR..', 'RR..', 'RRRR', '.RR.']],
    way: 'rain',
  },
  hurt: { left: BENT_LEFT, right: BENT_RIGHT, mouth: 'flat' },
  grave: layProps(Array<string>(20).fill('.'.repeat(24)), props, [['stuck', 8, 0], ['foot', 0, 7], ['foot', 16, 6], ['mound', 0, 12]]),
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 300 },
    { isGone: true, over: [['stuck', 8, 4], ['foot', 0, 9], ['foot', 16, 13], ['mound', 0, 16]], ms: 110 },
    { isGone: true, over: [['stuck', 8, 4], ['foot', 0, 13], ['foot', 16, 9], ['mound', 0, 16]], ms: 110 },
    { isGone: true, over: [['stuck', 8, 8], ['mound', 0, 16]], ms: 220 },
    { eyes: 'left', lift: -4, over: [['mound', 0, 16]], ms: 300 },
    { eyes: 'right', over: [['mound', 0, 16]], ms: 260 },
    { left: WINGS_UP, right: WINGS_UP, lift: 4, over: [['knife', 6, 7, 'flip'], ['clods', 0, 16]], ms: 160 },
    { left: WINGS_UP, right: WINGS_UP, lift: 4, over: [['knife', 0, 7], ['clods', 0, 18, 'flip']], ms: 160 },
    { over: [['knife', 0, 11], ['glint', 1, 8]], ms: 420 },
    { ms: 200 },
  ],
}
