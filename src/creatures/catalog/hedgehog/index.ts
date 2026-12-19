import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** Half curled: the chin is in and the spines come down over the face. */
const CURLING: HalfRows = {
  0: '............',
  1: '......O....O',
  2: '...O..OO..O.',
  3: '...OOO..OO..',
  4: '.O..........',
  5: '.OO.........',
  6: '..O.........',
  7: 'OO..........',
  8: '.OO..O..O..O',
  9: '..O...O..O..',
  10: 'OO..........',
  11: '.OO.O..O..O.',
  12: '..O..O..O..O',
  13: '.OO.........',
  14: '...OO.OO.OO.',
  15: '.....O..O..O',
}

/** A ball: spines all round and nothing else but two eyes. */
const BALL: HalfRows = {
  0: '............',
  1: '............',
  2: '.......O...O',
  3: '....O.O.O.O.',
  4: '....OO......',
  5: '.OOO........',
  6: '..O.........',
  7: '.O..........',
  8: 'OO...O..O..O',
  9: '.O....O..O..',
  10: 'OO..........',
  11: '.O..O..O..O.',
  12: '.OO..O..O..O',
  13: '...O........',
  14: '..OOOO..O..O',
  15: '......OO.OO.',
}

export default createCreature({
  id: 'hedgehog',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    "Whisper each line like a spy's message: a code name for something harmless, a password with its reply, or a denial that you said it. Never anything that could pass for a real warning.",
  palette: {
    O: '#b98068', // spines and feet
    P: '#f3dcb4', // not in the drawing: every palette has it
    F: '#f3dcb4', // face
    N: '#ee7f86', // nose
    M: '#ee7f86', // mouth
  },
  half: [
    '.......O...O',
    '...O...OO.O.',
    '...OO.O..O..',
    '...O........',
    'OOO.........',
    '.O..F.......',
    '..O.F.......',
    'OO..F.......',
    '.O...FF.....',
    '..O....FF...',
    'OO.......FNN',
    '.O.........N',
    '..O.........',
    '..O.OOO.....',
    '..O.O..O....',
    '...OOOOOO...',
  ],
  eye: { x: 8, y: 5 },
  mouthRow: 12,
  gait: 'walk',
  step: {
    12: '..OOOOO.....',
    13: '..O....O....',
    14: '...OOOO.....',
    15: '............',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🍄',
  rarity: 1,
  nature: {
    stats: { debugger: 100, motivation: 30, roastMaster: 40, talker: 40, energy: 60, courage: 10 },
    bonus: { debugger: 40 },
    likes: 'login', // somebody is asked for a password at last
    dislikes: 'install', // strangers, and nobody searched them
    favourite: 'mushroom',
  },
  // Curls up into a ball of spines, and looks out of it whether they are gone.
  signature: [
    { left: CURLING, right: CURLING, eyes: 'closed', ms: 200 },
    { left: BALL, right: BALL, eyes: 'closed', ms: 1700 },
    { left: BALL, right: BALL, eyes: 'left', ms: 700 },
    { left: BALL, right: BALL, eyes: 'right', ms: 700 },
    { left: BALL, right: BALL, eyes: 'closed', ms: 900 },
    { left: CURLING, right: CURLING, eyes: 'open', ms: 320 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 12,
  sad: {
    0: '............',
    1: '............',
    2: '.....OO...OO',
    3: '...OO..OOO..',
    4: 'OOO.........',
    8: '.O..F.......',
    9: '..O..F......',
    10: 'OO....F....N',
    11: '.O.....F...N',
    12: '..O.....FFFF',
    15: '...OOOOO....',
  },
  // One spine stands up.
  twitch: {
    0: '..O....O...O',
    1: '..O....OO.O.',
    2: '..OOO.O..O..',
  },
})
