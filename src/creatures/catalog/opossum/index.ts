import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** The scream before the fall: all mouth. */
const SCREAM: HalfRows = {
  12: '.KKKKK..MMM.',
  13: '.KKKK..M....',
  14: '.KKKK..M....',
  15: '.KKKKK..MMMM',
}

/** Flat on its back: the snout and the feet in the air, the ears on the floor. */
const DEAD: HalfRows = {
  0: 'P.P......ONN',
  1: 'PPPP....O..N',
  2: 'PPP....O....',
  3: '.PP...O.....',
  4: '.KK..O......',
  5: '.KKKO.......',
  6: '..KKO.......',
  7: '..KKO.......',
  8: '...KO.......',
  9: '....O.......',
  10: '....O.....KK',
  11: 'KKK..OOOOOKK',
  12: 'KKKKK.......',
  13: 'KKKKK.......',
  14: 'KKKKK.......',
  15: '.KKK........',
}

/** The same, with one eye that has to know who is looking. */
const PEEPING: HalfRows = {
  ...DEAD,
  4: '.KK..O..EE..',
  5: '.KKKO...EE..',
}

export default createCreature({
  id: 'opossum',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Two beats: a short scream or a last farewell over some trifle, worded anew each time, then a small, polite apology or correction of itself. Pure theatre: nobody is ever hurt, and it never dies.',
  palette: {
    O: '#ece6ea', // the long white face
    P: '#f2a0ab', // bare feet and tail
    K: '#7c7590', // ears, fur, and its peak on the brow
    N: '#ee7f92', // nose
    M: '#ee7f92', // mouth
  },
  half: [
    '..KK........',
    '.KKKK.....KK',
    '.KKKK.OOOOKK',
    '..KKKO......',
    '....O.......',
    '....O.......',
    '....O.......',
    '.....O......',
    '...KK.O.....',
    '..KKK..O....',
    '..KKKK..OONN',
    '..KKKK....NN',
    '.KKKKK......',
    '.KKKKK......',
    '.KKKKKPPP...',
    '.KKKK.PPPP..',
  ],
  eye: { x: 8, y: 5 },
  mouthRow: 12,
  gait: 'walk',
  step: {
    9: 'P.P.K..O....',
    10: 'PPPPKK..OONN',
    11: '.PPPKK....NN',
    12: '..KKKK......',
    13: '...KKK......',
    14: '...KKK......',
    15: '....KKKK....',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🍇',
  rarity: 2,
  nature: {
    stats: { debugger: 40, motivation: 60, roastMaster: 15, talker: 100, energy: 95, courage: 0 },
    bonus: { talker: 20, energy: 20 },
    likes: 'lateNight', // in the dark nobody sees it faint
    dislikes: 'errorStreak', // there is only so much floor to drop on
    favourite: 'banana-peel',
  },
  // Screams, drops as if dead, and peeps with one eye whether anybody saw.
  signature: [
    { left: SCREAM, right: SCREAM, ms: 500 },
    { left: DEAD, right: DEAD, eyes: 'closed', ms: 1800 },
    { left: PEEPING, right: DEAD, eyes: 'closed', ms: 800 },
    { left: DEAD, right: DEAD, eyes: 'closed', ms: 900 },
    { left: PEEPING, right: DEAD, eyes: 'closed', ms: 500 },
    { eyes: 'left', ms: 500 },
    { eyes: 'right', ms: 500 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 13,
  // Its ears hang down, and its chin.
  sad: {
    0: '............',
    1: '..........KK',
    2: '.....OOOOOKK',
    3: '.KKKO.......',
    4: 'KKKKO.......',
    5: 'KKKKO.......',
    6: 'KKKKO.......',
    7: 'KKK.O.......',
    8: '...K.O......',
    9: '..KK.O....NN',
    10: '..KKK.O...NN',
    11: '..KKK..O...N',
    12: '.KKKKK..OOOO',
    14: '.KKKKKPP....',
    15: '.KKKK.PP....',
  },
  // Its bare tail curls up beside it.
  twitch: {
    9: '.PP.KK.O....',
    10: 'P..PKK..OONN',
    11: 'P.PPKK....NN',
    12: 'P...KK......',
    13: 'P...KK......',
    14: 'P...KKPPP...',
    15: '.PPPK.PPPP..',
  },
})
