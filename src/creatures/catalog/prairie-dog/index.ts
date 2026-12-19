import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** The near side of a head turned away: the snout has gone round to it. */
const AWAY_NEAR: HalfRows = {
  4: '...O......',
  5: 'NNOO......',
  6: 'NN........',
  7: 'NN........',
  8: 'OOOO......',
}

/** The far side of it: all cheek, and no nose. */
const AWAY_FAR: HalfRows = {
  6: '...O......',
  7: '..O.......',
}

/** Half way back, the nose is still off the middle. */
const HALF_WAY: HalfRows = {
  6: '...O...NN.',
  7: '..O....NN.',
}

/** The same face, when the truth has sunk in. */
const STARE: HalfRows = {
  4: '.OOO.EE...',
  5: '...OEEEE..',
  6: '...OEEEE.N',
  7: '..O..EE..N',
}

export default createCreature({
  id: 'prairie-dog',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'A narrator of episodes: a line of suspense, three dots and a held breath in the middle, then the revelation, which is something banal. Now and then a thing has a name and a past. Never screams.',
  palette: {
    O: '#d6a263', // sandy outline
    P: '#d6a263',
    K: '#8a5a3c', // tip of the tail
    W: '#f3e3c3', // pale belly
    N: '#d9694f', // nose
    M: '#d9694f', // mouth
  },
  half: [
    '......OOOO',
    '....OO....',
    '..OO......',
    '.OOO......',
    '.OOO......',
    '...O......',
    '...O.....N',
    '..O......N',
    '..O.......',
    '...O......',
    '....OO....',
    '.....O....',
    '....OO..WW',
    '....OOOOWW',
    '....O.OOWW',
    '....O..OWW',
    '....O.WWWW',
    '....O.WWWW',
    '....O.WWWW',
    '..OOOOO.WW',
  ],
  eye: { x: 5, y: 4 },
  mouthRow: 8,
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '🍿',
  rarity: 2,
  nature: {
    stats: { debugger: 60, motivation: 25, roastMaster: 45, talker: 100, energy: 15, courage: 65 },
    bonus: { talker: 40 },
    likes: 'errorStreak', // every one is a cliffhanger
    dislikes: 'design', // nobody ever fainted over a margin
    favourite: 'popcorn',
  },
  // Freezes with its back to the truth, turns round slowly, and stares.
  signature: [
    { left: AWAY_FAR, right: AWAY_NEAR, eyes: 'right', ms: 1500 },
    { left: AWAY_FAR, right: HALF_WAY, eyes: 'right', ms: 700 },
    { eyes: 'right', ms: 500 },
    { ms: 300 },
    { left: STARE, right: STARE, ms: 2400 },
    { eyes: 'closed', ms: 160 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 17,
  // Its ears hang, and so does its chin.
  sad: {
    2: '...O......',
    3: '..OO......',
    4: '.OOO......',
    5: '.OOO......',
    6: '.OOO.....N',
    9: '..O.......',
    10: '..O.......',
    11: '...O......',
  },
  // The dark tip of its tail flicks up beside it.
  twitch: {
    12: '.KK.OO..WW',
    13: 'KKK.OOOOWW',
    14: 'KKK.O.OOWW',
    15: 'KK..O..OWW',
    16: 'OO..O.WWWW',
    17: '.OO.O.WWWW',
    18: '..OOO.WWWW',
  },
})
