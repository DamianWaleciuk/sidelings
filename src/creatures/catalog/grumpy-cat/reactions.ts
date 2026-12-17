import { lay, mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** All its fur on end. */
const FUR: HalfRows = {
  5: '.OO.......',
  6: '..O.OOOO..',
  7: 'OO......O.',
  8: '.O........',
  9: 'O.........',
  10: '.O........',
  11: 'O........N',
  12: '.O......MM',
  13: 'OO.....M..',
  14: '..O.......',
  15: 'OO........',
  16: '..O.......',
  17: 'OOO..OO...',
  18: '..O.O..O..',
}

/** An ear that is bent over its brow. */
const EAR_FOLDED: HalfRows = {
  ...FUR,
  0: '..........',
  1: '..OOO.....',
  2: '.OOO.O....',
  3: 'OOOO..O...',
  4: 'OO.....OOO',
}

/** A cardboard box with its flaps open and a paw print on it. */
const BOX: Grid = mirrored([
  'C.........',
  '.CC.......',
  '..CCCCCCCC',
  '..C       ',
  '..C    CC ',
  '..C    CC ',
  '..C CC    ',
  '..C CC  CC',
  '..C    CCC',
  '..C    CCC',
  '..C       ',
  '..CCCCCCCC',
])

const CROSS: Grid = ['...KK...', '...KK...', 'KKKKKKKK', 'KKKKKKKK', '...KK...', '...KK...', '...KK...', '...KK...', '...KK...', '...KK...']

const props = {
  box: BOX,
  tipped: ['.....KK.', '.KK.KKK.', '.KKKKK..', '..KKK...', '.KKKKK..', 'KKK.KKK.', '.K...KKK', '......K.'],
  paw: ['.OOO.', 'OOOOO', 'OOOOO', 'O.O.O'],
  flat: ['CC................CC', '.CCCCCCCCCCCCCCCCCC.', 'CCCCCCCCCCCCCCCCCCCC'],
} satisfies Reactions['props']

/** It comes out of its box, a paw first, and sits down on it. */
export const REACTIONS: Reactions = {
  burst: {
    palette: { W: '#e6edf7', F: '#ff9d5c', B: '#5cc8ff', Y: '#ffd866' },
    // Little fish, nose up, in three sizes.
    bits: [
      ['.F.', 'FFF', 'FFF', 'FFF', '.F.', 'F.F'],
      ['.W.', 'WWW', 'WWW', '.W.', 'W.W'],
      ['.B.', 'BBB', 'BBB', '.B.', '.B.', 'B.B'],
      ['.Y.', 'YYY', '.Y.', 'Y.Y'],
    ],
    way: 'fountain',
    count: 6,
    isSteered: true,
  },
  hurt: { left: EAR_FOLDED, right: FUR },
  grave: lay([...Array<string>(8).fill('.'.repeat(20)), ...BOX], CROSS, 6, 0),
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 300 },
    { isGone: true, over: [['grave', 2, 0]], ms: 80 },
    { isGone: true, over: [['grave', -2, 0]], ms: 80 },
    { isGone: true, over: [['tipped', 11, 5], ['box', 0, 12], ['paw', 3, 11]], ms: 350 },
    { eyes: 'left', lift: 4, over: [['box', 0, 12], ['paw', 3, 13], ['paw', 12, 13]], ms: 350 },
    { eyes: 'right', lift: 4, over: [['box', 0, 12], ['paw', 3, 13], ['paw', 12, 13]], ms: 350 },
    { eyes: 'closed', lift: 4, behind: [['flat', 0, 21]], ms: 220 },
    { eyes: 'boredLeft', over: [['flat', 0, 21]], ms: 450 },
    { ms: 200 },
  ],
}
