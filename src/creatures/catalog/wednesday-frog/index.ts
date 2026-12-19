import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** Air going in: the throat swells under the mouth. */
const FILLING: HalfRows = {
  12: '..O...YYYYYY',
  13: '.O..YYYYYYYY',
  14: 'O...YYYYYYYY',
  15: '.OO...YYYYYY',
}

/** The throat as large as a balloon, and the call. */
const CALLING: HalfRows = {
  0: 'S...........',
  1: '.S..OOOO....',
  2: '...O....O...',
  3: 'SS.O....O...',
  8: 'O.......YYYY',
  9: 'O...YYYYYYYY',
  10: 'O..YYYYYYYYY',
  11: '.O.YYYYYYYYY',
  12: 'O.YYYYYYYYYY',
  13: 'O.YYYYYYYYYY',
  14: 'O..YYYYYYYYY',
  15: '.O...YYYYYYY',
}

/** A mouth too short to call anything out. */
const DROOPING: HalfRows = {
  8: 'O.........NN',
  9: 'O.......NN..',
}

export default createCreature({
  id: 'wednesday-frog',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Shout each line as a public notice, like a town crier to a crowd, then let a small dry aside undo it. Never name the day it is today, nor say how far off any day is.',
  palette: {
    O: '#86cf5a', // outline
    P: '#86cf5a', // not in the drawing: every palette has it
    N: '#e0707a', // mouth, shut
    M: '#e0707a', // mouth
    Y: '#f3e08a', // throat
    S: '#f3e08a', // call
  },
  half: [
    '............',
    '....OOOO....',
    '...O....O...',
    '...O....O...',
    '..O......O..',
    '..O......OOO',
    '..O.........',
    '.O..........',
    'O..NNNNNNNNN',
    'O...........',
    'O...........',
    '.O..........',
    '..O......YYY',
    '.O.OO...YYYY',
    'O....O..YYYY',
    '.OOOOOO..YYY',
  ],
  eye: { x: 5, y: 4 },
  mouthRow: 9,
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '🪰',
  rarity: 1,
  nature: {
    stats: { debugger: 10, motivation: 60, roastMaster: 20, talker: 100, energy: 70, courage: 20 },
    bonus: { talker: 40 },
    likes: 'release', // a day to announce
    dislikes: 'lateNight', // the day is used up
    favourite: 'lily',
  },
  // Fills its throat with air and calls.
  signature: [
    { left: FILLING, right: FILLING, eyes: 'closed', ms: 320 },
    { left: CALLING, right: CALLING, eyes: 'smiling', ms: 700 },
    { left: FILLING, right: FILLING, ms: 240 },
    { left: CALLING, right: CALLING, eyes: 'smiling', ms: 900 },
    { left: FILLING, right: FILLING, ms: 240 },
    { ms: 500 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 10,
  twitch: {
    0: '....OOOO....',
    1: '...O....O...',
  },
  sad: DROOPING,
})
