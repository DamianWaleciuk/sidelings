import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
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
  3: 'SS..HHHHHH',
  4: 'HHHH......',
  5: 'HHO.......',
  6: 'HHO.......',
  7: 'HHO.......',
  8: '.O....NNNN',
  9: '.O..NNNNNN',
  10: 'OO....NNNN',
  11: 'O.........',
  12: 'OOOOOOOOOO',
  13: 'OO.OOOOOOO',
  14: 'OOO....OOO',
  15: '.OOOOOOOOO',
}

/** Let go, and for a moment thinner than it was made. */
const POPPED: HalfRows = {
  1: '....HHHHHH',
  2: '...HH.....',
  3: '...H......',
  4: '.HHO......',
  5: '.HHO......',
  6: '.HHO......',
  7: '.HHO......',
  8: '...O....NN',
  9: '...O..NNNN',
  10: '...O...NNN',
  11: '..O.......',
  12: '.OOOOOOOOO',
  13: '.OO.OOOOOO',
  14: '.OOO..OOOO',
  15: '..OOOOOOOO',
}

/** Wings on the ground, and a bill too small for a question. */
const DROOPING: HalfRows = {
  8: '..O......N',
  9: '..O.....NN',
  10: '...O....NN',
  11: '...O......',
  12: '.OOOOOOOOO',
  13: 'OO.OOOOOOO',
  14: 'OO.OOOOOOO',
}

export default createCreature({
  id: 'rubber-duck',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Every line you say is one question and ends with a question mark. Calm, innocent and oddly exact: ask the one small thing that leads the person to the answer.',
  palette: {
    O: '#f5d04c', // outline
    P: '#f5d04c', // not in the drawing: every palette has it
    H: '#7aa2ff', // headphones: it listens
    N: '#f0883e', // bill
    M: '#f0883e', // mouth
    S: '#5cc8ff', // squeak
  },
  half: [
    '.....HHHHH',
    '...HHHHHHH',
    '..HH......',
    '..H.......',
    'HHO.......',
    'HHO.......',
    'HHO.......',
    'HHO.......',
    '..O.....NN',
    '..O..NNNNN',
    '...O..NNNN',
    '.OO.......',
    'OOOOOOOOOO',
    'OO.OOOOOOO',
    'OOO...OOOO',
    '.OOOOOOOOO',
  ],
  eye: { x: 5, y: 4 },
  mouthRow: 9,
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '🫧',
  rarity: 1,
  nature: {
    stats: { debugger: 95, motivation: 45, roastMaster: 0, talker: 60, energy: 5, courage: 75 },
    bonus: { debugger: 40 },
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
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 11,
  twitch: { 10: 'O..O..NNNN', 11: 'OOO.......' },
  sad: DROOPING,
})
