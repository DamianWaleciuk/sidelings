import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** Its curled tail beside the body, curling in, and its tongue out. */
const TAIL_IN: HalfRows = {
  12: '.OOO..WWWWMM',
  13: 'OOOOO.WWWWMM',
  14: 'OO.OO.WWWWMM',
  15: 'OO..O.......',
  16: 'OO...ORRRRRR',
  17: 'OOO..O.RRRRR',
  18: '.OOOO....RRR',
  19: '..OOOO.....R',
}

/** The tail swung outwards. */
const TAIL_OUT: HalfRows = {
  12: '......WWWWMM',
  13: 'OOOO..WWWWMM',
  14: 'OOOOO.WWWWMM',
  15: 'O..OO.......',
  16: 'O.OOOORRRRRR',
  17: '...OOO.RRRRR',
  18: '..OOO....RRR',
  19: '..OOOO.....R',
}

/** The side without the tail, for the other half of the tongue. */
const TONGUE: HalfRows = {
  12: 'WWWW..WWWWMM',
  13: 'WWWWW.WWWWMM',
  14: '.WWWWWWWWWMM',
}

const EAR_DOWN: HalfRows = {
  0: '............',
  1: '............',
  2: 'OOO.........',
  3: 'OOOOOOOOOOOO',
}

export default createCreature({
  id: 'shiba',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Speak in broken scraps of two or three words, with the small wrong words of a happy dog, never whole sentences. Strung together they tell one tiny story, with a turn at the end. Never "wow".',
  palette: {
    O: '#e8a04e', // coat
    P: '#f6e7cb', // not in the drawing: every palette has it
    W: '#f6e7cb', // cheeks and muzzle
    R: '#4fae9b', // neckerchief
    N: '#b5654a', // nose
    M: '#ee8290', // mouth
  },
  half: [
    '...OO.......',
    '..OOOO......',
    '..OOOOO.....',
    '..OO...OOOOO',
    '.OO.........',
    '.O....OO....',
    '.O..........',
    'O...........',
    'W...........',
    'W.......WWNN',
    'WW......WWNN',
    'WWW.....WW..',
    'WWWW..WWWW.M',
    'WWWWW.WWWWM.',
    '.WWWWWWWWW..',
    '............',
    '...OOORRRRRR',
    '...O...RRRRR',
    '..O......RRR',
    '..OOOO.....R',
  ],
  eye: { x: 5, y: 8 },
  mouthRow: 12,
  gait: 'walk',
  step: {
    16: '.OOOOORRRRRR',
    17: 'OOOO...RRRRR',
    18: 'OOOO.....RRR',
    19: '.OO........R',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🦴',
  rarity: 2,
  nature: {
    stats: { debugger: 15, motivation: 90, roastMaster: 0, talker: 35, energy: 100, courage: 70 },
    bonus: { motivation: 20, energy: 20 },
    likes: 'thanks', // it has no idea what for, and is beside itself
    dislikes: 'lateNight', // nobody throws anything in the dark
    favourite: 'sausage',
  },
  // A sidelong glance, and the tail gives away what it thinks.
  signature: [
    { eyes: 'boredRight', ms: 700 },
    { left: TONGUE, right: TAIL_IN, eyes: 'boredRight', ms: 200 },
    { left: TONGUE, right: TAIL_OUT, eyes: 'boredRight', ms: 200 },
    { left: TONGUE, right: TAIL_IN, eyes: 'boredRight', ms: 200 },
    { left: TONGUE, right: TAIL_OUT, eyes: 'boredRight', ms: 200 },
    { left: TONGUE, right: TAIL_IN, eyes: 'smiling', ms: 200 },
    { left: TONGUE, right: TAIL_OUT, eyes: 'smiling', ms: 200 },
    { left: TONGUE, right: TAIL_IN, eyes: 'smiling', ms: 600 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 17,
  twitch: EAR_DOWN,
  sad: { ...EAR_DOWN, 12: 'WWW.....WW.M', 13: 'WWWW....WWM.', 14: '.WWW....WW..' },
})
