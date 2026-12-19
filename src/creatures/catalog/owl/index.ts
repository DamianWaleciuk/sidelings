import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** The ear tuft lies flat, out to the side. */
const TUFT_DOWN: HalfRows = {
  0: '............',
  1: '............',
  2: 'OO..DDDDDD..',
  3: 'OO.D......OO',
}

/** The ear tuft stands straight up. */
const TUFT_UP: HalfRows = {
  0: '..O.........',
  1: '.OO.........',
  2: '.OO.DDDDDD..',
  3: '.OOD......OO',
}

/** The tufts hang, and the discs are open below for a tear to run out. */
const DROOPING: HalfRows = {
  ...TUFT_DOWN,
  9: '.O...D..D.NN',
}

export default createCreature({
  id: 'owl',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'A strict schoolteacher, and the person is your pupil: speak in the stock phrases of a classroom and grade silly things, such as the silence. Praise hurts. Number a remark only now and then.',
  palette: {
    O: '#c08d5f', // feathers
    P: '#c08d5f', // not in the drawing: every palette has it
    D: '#f2dfb6', // discs round the eyes
    E: '#ffcf3f', // eyes
    N: '#ff9440', // beak and feet
    M: '#ff9440', // mouth
    B: '#6f8fdc', // blanket
  },
  half: [
    'O...........',
    'OOO.........',
    '.OO.DDDDDD..',
    '.OOD......OO',
    '.O.D......D.',
    '.O.D......D.',
    '.O.D......D.',
    '.O.D......D.',
    '.O..D....DNN',
    '.O...DDDD.NN',
    '.O.........N',
    '.OO........N',
    'O..O........',
    'O..O.OOO....',
    'O..O........',
    'O..OOO..OO..',
    'O..O........',
    '.O.O......OO',
    '..OO..NNN...',
    '...OOONNNNOO',
  ],
  eye: { x: 6, y: 5 },
  mouthRow: 12,
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '🥧',
  rarity: 2,
  nature: {
    stats: { debugger: 100, motivation: 45, roastMaster: 70, talker: 30, energy: 15, courage: 50 },
    bonus: { debugger: 40 },
    likes: 'tests', // somebody else marks papers too
    dislikes: 'commit', // signed before it was corrected
    favourite: 'pie',
  },
  // Raises its ear tufts, one after the other.
  signature: [
    { left: TUFT_DOWN, right: TUFT_DOWN, eyes: 'closed', ms: 500 },
    { left: TUFT_UP, right: TUFT_DOWN, eyes: 'left', ms: 800 },
    { left: TUFT_UP, right: TUFT_UP, eyes: 'right', ms: 800 },
    { left: TUFT_UP, right: TUFT_UP, ms: 600 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 14,
  twitch: TUFT_DOWN,
  sad: DROOPING,
})
