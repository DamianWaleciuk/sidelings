import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** Both paws at the mouth, with a seed between them. */
const SEED_UP: HalfRows = {
  12: '..OO.OO.SS',
  13: '...OO..OSS',
  14: '..O..OO.SS',
  15: '...OOOOO..',
}

const CHEEKS_FULL: HalfRows = {
  6: '.O........',
  7: 'O.........',
  8: 'O.CCC....N',
  9: 'O.CCCC....',
  10: 'O.CCCC....',
  11: 'O.CCCC....',
  12: '.O......GG',
}

const CHEEKS_BURSTING: HalfRows = {
  3: '.OO.......',
  4: '.O........',
  5: 'O.........',
  6: 'O.........',
  7: 'O.CC......',
  8: 'O.CCCCC..N',
  9: 'O.CCCCCC.N',
  10: 'O.CCCCCC..',
  11: 'O.CCCCCC..',
  12: 'O.......GG',
  13: '.O.......G',
}

/** Nothing in them, and nothing to come. */
const CHEEKS_EMPTY: HalfRows = {
  1: '.....OO...',
  2: '.OOOO.....',
  3: 'O..O......',
  4: '.OOO......',
  8: '.O.......N',
  9: '.O........',
  10: '.O........',
  11: '.O........',
}

const EAR_FLAT: HalfRows = {
  1: '.....OO...',
  2: 'OOOOO.....',
  3: '.OOO......',
}

export default createCreature({
  id: 'broker-hamster',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Read out a ticker tape: a thing at hand in capitals, its percent, a hot tip. Breathless scraps, all exclaimed. Whatever falls is a chance to buy. Never a real company, coin or person.',
  palette: {
    O: '#e39a4f', // outline
    P: '#f7d9a8', // not in the drawing: every palette has it
    C: '#f7d9a8', // cheek pouches
    N: '#f08fa9', // nose
    G: '#4fc46a', // tie: green, for up
    S: '#e9e4da', // the seed it stuffs in
  },
  half: [
    '.......OOO',
    '..OO.OO...',
    '.O..O.....',
    '.O.O......',
    '..O.......',
    '..O.......',
    '..O.......',
    '.O........',
    '.O.CC....N',
    '.O.CCC....',
    '.O.CCC....',
    '.O..CC....',
    '..O.....GG',
    '..O......G',
    '..O.OO..GG',
    '.OOOOOO..G',
  ],
  eye: { x: 6, y: 5 },
  mouthRow: 9,
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '🌽',
  rarity: 1,
  nature: {
    stats: { debugger: 0, motivation: 85, roastMaster: 0, talker: 50, energy: 55, courage: 90 },
    bonus: { motivation: 20, courage: 20 },
    likes: 'push', // straight to market
    dislikes: 'docs', // the small print
    favourite: 'corn',
  },
  // Stuffs its cheeks till they bulge.
  signature: [
    { left: SEED_UP, right: SEED_UP, ms: 320 },
    { left: CHEEKS_FULL, right: CHEEKS_FULL, eyes: 'smiling', ms: 260 },
    { left: { ...CHEEKS_FULL, ...SEED_UP }, right: { ...CHEEKS_FULL, ...SEED_UP }, ms: 320 },
    { left: CHEEKS_BURSTING, right: CHEEKS_BURSTING, ms: 700 },
    { left: CHEEKS_BURSTING, right: CHEEKS_BURSTING, eyes: 'left', ms: 350 },
    { left: CHEEKS_BURSTING, right: CHEEKS_BURSTING, eyes: 'right', ms: 350 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 13,
  twitch: EAR_FLAT,
  sad: CHEEKS_EMPTY,
})
