import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** Pressed flat by an unseen hand, with the squeak it makes. */
const SQUEEZED: HalfRows = {
  0: 'S.........',
  1: '.S........',
  2: '..........',
  3: 'SS..OOOOOO',
  4: '..OO......',
  5: '.O........',
  6: '.O........',
  7: '.O........',
  8: '.O..NNNNNN',
  9: '.O..NNNNNN',
  10: 'OO....NNNN',
  11: 'O.........',
  12: 'O.........',
  13: 'O.........',
  14: 'O.........',
  15: '.OOOOOOOOO',
}

/** Let go, and for a moment thinner than it was made. */
const POPPED: HalfRows = {
  2: '....O.....',
  3: '...O......',
  4: '...O......',
  5: '...O......',
  6: '...O......',
  7: '...O......',
  8: '...O..NNNN',
  9: '...O..NNNN',
  10: '...O...NNN',
  11: '..O.......',
  12: '.O........',
  13: '.O........',
  14: '.O........',
  15: '..OOOOOOOO',
}

/** Wings on the ground, and a bill too small for a question. */
const DROOPING: HalfRows = {
  8: '..O......N',
  9: '..O.....NN',
  10: '...O....NN',
  11: '...O......',
  12: '.OO.......',
  13: 'O..O......',
  14: 'O...O.....',
}

export default createCreature({
  id: 'rubber-duck',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Every line you say is one question and ends with a question mark. Calm, innocent and oddly exact: ask the one small thing nobody wants to be asked.',
  palette: {
    O: '#f5d04c', // outline
    P: '#f5d04c', // not in the drawing: every palette has it
    N: '#f0883e', // bill
    M: '#f0883e', // mouth
    S: '#5cc8ff', // squeak
  },
  half: [
    '.......OOO',
    '.....OO...',
    '...OO.....',
    '...O......',
    '..O.......',
    '..O.......',
    '..O.......',
    '..O.......',
    '..O.N..NNN',
    'O..ONNNNNN',
    'OO.O..NNNN',
    'O.O.......',
    'O..OO.....',
    'O....OO...',
    '.O........',
    '..OOOOOOOO',
  ],
  eye: { x: 5, y: 5 },
  mouthRow: 9,
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '🫧',
  rarity: 1,
  nature: {
    stats: { debugger: 95, motivation: 45, roastMaster: 0, talker: 80, energy: 5, courage: 55 },
    bonus: { debugger: 20, talker: 20 },
    likes: 'bug', // at last somebody explains one to it
    dislikes: 'rush', // no time for questions
    favourite: 'bread',
  },
  // Is squeezed with a squeak, and pops back into shape.
  signature: [
    { left: SQUEEZED, right: SQUEEZED, eyes: 'closed', ms: 420 },
    { left: POPPED, right: POPPED, ms: 160 },
    { ms: 260 },
    { left: SQUEEZED, right: SQUEEZED, eyes: 'closed', ms: 300 },
    { left: POPPED, right: POPPED, ms: 160 },
    { eyes: 'smiling', ms: 900 },
  ],
  special: SPECIAL,
  reactions: REACTIONS,
  squashRow: 11,
  twitch: { 7: 'O.O.......', 8: 'OOO.N..NNN' },
  sad: DROOPING,
})
