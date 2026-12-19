import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** Flippers straight out to the sides, the body drawn in between them. */
const FLIPPERS_OUT: HalfRows = {
  10: '..OOO.....',
  11: 'OOOOO.....',
  12: 'OOOOO.R..R',
  13: 'OO..O.RRRR',
  14: '....O.R..R',
  15: '....O.....',
  16: '...O......',
  17: '...O......',
}

/** Bent forward as well: the crown, the crest and the beak low. */
const BOWING: HalfRows = {
  ...FLIPPERS_OUT,
  0: '..........',
  1: '..........',
  2: '......OOOO',
  3: '.YYYYY....',
  4: 'Y.O.......',
  6: '..O.......',
  7: '..O.......',
  8: '..O.....NN',
  9: '...O....NN',
  10: '..OOO....N',
}

/** The crest hangs limp beside the face. */
const DROOPING: HalfRows = {
  0: '......OOOO',
  1: '...YYY....',
  2: '.YY.......',
  3: 'Y.........',
  4: 'Y.O.......',
  5: 'Y.O.......',
  6: 'Y.O.....NN',
  7: 'Y.O.....NN',
}

export default createCreature({
  id: 'penguin',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'A snob nobody asks about the system he built himself: bring it up unasked and judge the tools of the person with pained politeness. Correct a word like a pedant only now and then.',
  palette: {
    O: '#6f9fe0', // outline and flippers
    P: '#f08fa9', // feet
    E: '#e4f1ff', // eyes
    N: '#ff7d4d', // beak
    M: '#ff7d4d', // mouth
    Y: '#f7d046', // crest
    R: '#d9486e', // bow tie
  },
  half: [
    '......OOOO',
    'Y..YYY....',
    '.YYYYY....',
    'Y.........',
    '..O.......',
    '..O.......',
    '..O.....NN',
    '..O.....NN',
    '..O......N',
    '...O......',
    '..OO......',
    '.OOO......',
    'OO.O..R..R',
    'OO.O..RRRR',
    'OO.O..R..R',
    'OO.O......',
    'OO.O......',
    '.O.O......',
    '...O.PPP..',
    '....PPPPOO',
  ],
  eye: { x: 5, y: 4 },
  mouthRow: 9,
  gait: 'walk',
  step: {
    16: 'OO.O.PPP..',
    17: '.O.OPPPP..',
    18: '........OO',
    19: '..........',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🦐',
  rarity: 2,
  nature: {
    stats: { debugger: 100, motivation: 30, roastMaster: 70, talker: 80, energy: 10, courage: 20 },
    bonus: { debugger: 20, talker: 20 },
    likes: 'install', // a chance to say how it builds its own
    dislikes: 'login', // at home it is root
    favourite: 'herring',
  },
  // Bows, with the flippers out to the sides.
  signature: [
    { left: FLIPPERS_OUT, right: FLIPPERS_OUT, ms: 260 },
    { left: BOWING, right: BOWING, eyes: 'closed', ms: 1200 },
    { left: FLIPPERS_OUT, right: FLIPPERS_OUT, ms: 260 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 16,
  twitch: { 0: 'Y.....OOOO', 1: '.YYYYY....', 2: 'YYYYYY....', 3: '..........' },
  sad: DROOPING,
})
