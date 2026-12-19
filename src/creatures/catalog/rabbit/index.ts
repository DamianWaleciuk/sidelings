import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** An ear hanging down beside the face. */
const EAR_DOWN: HalfRows = {
  0: '..........',
  1: '..........',
  2: '..........',
  3: '..........',
  4: '..........',
  5: '..........',
  6: '..........',
  7: '..........',
  8: '..........',
  9: '.......OOO',
  10: '..OOOOO...',
  11: '.O.O......',
  12: 'O..O......',
  13: 'O..O......',
  14: 'O..O......',
  15: 'O..O......',
  16: 'O..OPP...N',
  17: 'O..O......',
  18: '.OOO......',
}

const PAW_HIGH: HalfRows = {
  ...EAR_DOWN,
  15: 'O.OO......',
  16: 'OO..OO...N',
  17: 'O.....O...',
  18: '.O...O....',
  19: '..OOO.....',
}

const PAW_LOW: HalfRows = {
  ...EAR_DOWN,
  16: 'O..O.....N',
  17: 'O.OOO.....',
  18: 'OO...O....',
  19: '..O..O....',
  20: '..OOO.....',
}

export default createCreature({
  id: 'rabbit',
  about: ABOUT,
  personality: PERSONALITY,
  palette: {
    O: '#a894cc', // outline
    P: '#f08fa9', // ears and cheeks
    N: '#f08fa9', // nose
  },
  half: [
    '......OO..',
    '.....O..O.',
    '.....O..O.',
    '.....O..O.',
    '.....OPPO.',
    '.....OPPO.',
    '.....OPPO.',
    '.....OPPO.',
    '.....O..O.',
    '....O....O',
    '...O......',
    '..O.......',
    '..O.......',
    '..O.......',
    '..O.......',
    '..O.......',
    '..O.PP...N',
    '..O.......',
    '...O......',
    '...O......',
    '..O.......',
    '..O..OO...',
    '..O.O..O..',
    '...OOOOOOO',
  ],
  eye: { x: 6, y: 12 },
  mouthRow: 17,
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '🥕',
  rarity: 1,
  nature: {
    stats: { debugger: 50, motivation: 25, roastMaster: 55, talker: 45, energy: 5, courage: 100 },
    bonus: { courage: 40 },
    likes: 'longTurn', // time for a nap
    dislikes: 'rush',
    favourite: 'cake',
  },
  // Pulls an ear down and washes it.
  signature: [
    { left: EAR_DOWN, ms: 500 },
    { left: PAW_LOW, eyes: 'closed', ms: 260 },
    { left: PAW_HIGH, eyes: 'closed', ms: 260 },
    { left: PAW_LOW, eyes: 'closed', ms: 260 },
    { left: PAW_HIGH, eyes: 'closed', ms: 260 },
    { left: PAW_LOW, eyes: 'closed', ms: 260 },
    { left: EAR_DOWN, ms: 400 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 20,
  twitch: {
    0: '..........',
    1: '..........',
    2: '..........',
    3: '..OOOO....',
    4: '.O....O...',
    5: '..OOO..O..',
    6: '.....O.O..',
    7: '.....O..O.',
  },
  sad: EAR_DOWN,
})
