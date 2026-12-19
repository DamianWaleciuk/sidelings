import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** Sitting up, a paw under the chin, rubbing up along the other one. */
const PAW_HIGH: HalfRows = {
  12: 'O...KK......',
  13: '.OOO....OOO.',
  14: '...O...O...O',
  15: '...O..O....O',
  16: '...O..O...OO',
  17: '...O...OOO..',
  18: '..O.........',
  19: '..OOOOOOOOOO',
}

/** And down again. */
const PAW_LOW: HalfRows = {
  12: 'O...KK......',
  13: '.OOO........',
  14: '...O....OOO.',
  15: '...O...O...O',
  16: '...O..O....O',
  17: '...O..O...OO',
  18: '..O....OOO..',
  19: '..OOOOOOOOOO',
}

/** The paw that keeps still, and the end of the tail behind it. */
const PAW_STILL: HalfRows = {
  ...PAW_LOW,
  16: 'KK.O..O....O',
  17: 'KKOO..O...OO',
  18: 'KKOO...OOO..',
  19: '.KOOOOOOOOOO',
}

const EAR_DOWN: HalfRows = {
  0: '............',
  1: '............',
  2: '.OOO..OOOOOO',
  3: 'O...OO......',
}

export default createCreature({
  id: 'raccoon',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Talk like a dealer at a flea market: hold up one find, say where it is from or what it costs, then haggle. Prices are in odd small things, never in money. Often you outbid yourself.',
  palette: {
    O: '#b9b1a6', // outline
    P: '#b9b1a6', // not in the drawing: every palette has it
    K: '#77718a', // mask, and rings of the tail
    N: '#e0707a', // nose
    M: '#e0707a', // mouth
  },
  // It sits with its tail round its feet. The gap in its mask is as wide as an eye that looks either way.
  half: [
    '..OOO.......',
    '.O...O......',
    'O.....OOOOOO',
    'O...........',
    '.O........KK',
    '.O..KKKK..KK',
    '.O.KKKKKK..K',
    'O.KKKK......',
    'O.KKKK......',
    'O.KKKK......',
    'O.KKKK....NN',
    '.O.KKK.....N',
    'O...KKKK....',
    '.OOO.K......',
    '...O........',
    '...O........',
    '..KKOOKKOOKK',
    'KKKKOOKKOOKK',
    'KKKKOOKKOOKK',
    '.KKKOOKKOOKK',
  ],
  eye: { x: 7, y: 8 },
  mouthRow: 12,
  gait: 'walk',
  step: {
    12: 'O.....KK....',
    13: 'OOOO........',
    14: 'O...O.......',
    15: 'O...O.......',
    16: '.OOO..KKOOKK',
    17: '......KKOOKK',
    18: '......KKOOKK',
    19: '.......KOOKK',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🗑️',
  rarity: 1,
  nature: {
    stats: { debugger: 15, motivation: 45, roastMaster: 45, talker: 90, energy: 55, courage: 30 },
    bonus: { talker: 40 },
    likes: 'install', // a whole crate of other people's things
    dislikes: 'refactor', // somebody throws the old ones out
    favourite: 'pizza-crust',
  },
  // Rubs its paws and looks out on both sides.
  signature: [
    { left: PAW_LOW, right: PAW_STILL, eyes: 'left', ms: 260 },
    { left: PAW_HIGH, right: PAW_STILL, eyes: 'left', ms: 260 },
    { left: PAW_LOW, right: PAW_STILL, eyes: 'left', ms: 260 },
    { left: PAW_HIGH, right: PAW_STILL, eyes: 'right', ms: 260 },
    { left: PAW_LOW, right: PAW_STILL, eyes: 'right', ms: 260 },
    { left: PAW_HIGH, right: PAW_STILL, eyes: 'right', ms: 260 },
    { left: PAW_LOW, right: PAW_STILL, eyes: 'smiling', ms: 220 },
    { left: PAW_HIGH, right: PAW_STILL, eyes: 'smiling', ms: 220 },
    { left: PAW_LOW, right: PAW_STILL, eyes: 'smiling', ms: 500 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 14,
  twitch: EAR_DOWN,
  sad: { ...EAR_DOWN, 12: 'O...KK......' },
})
