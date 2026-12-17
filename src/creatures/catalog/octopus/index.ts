import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** The raised arm lies down along the others. */
const ARM_LOW: HalfRows = {
  1: '........OO....',
  2: '.......O......',
  3: '......O.......',
  4: '......O.......',
  5: '......O.......',
  6: '......O.......',
  7: '......O.......',
  8: '.......O...N..',
  9: '.......O....NN',
  10: '..OO...O......',
  11: '.O..OOOO......',
}

/** The raised arm uncurls and points at the ceiling. */
const ARM_UP: HalfRows = {
  0: 'OO........OOOO',
  1: 'O.......OO....',
  2: 'O......O......',
}

/** The arm under it goes up as well. */
const SECOND_UP: HalfRows = {
  ...ARM_UP,
  5: 'O.OO..O.......',
  6: 'O...O.O.......',
  7: 'O...O.O.......',
  8: 'O...O..O...N..',
  9: 'O...O..O....NN',
  10: '.O.OO..O......',
  12: '....OOO.OO..OO',
  13: '.......OO..OO.',
  14: '.......OO..OO.',
  15: '.....O.OO..OO.',
  16: '.....OOO.O.OO.',
  17: '......O..OOO..',
}

/** And the third one stretches out to the side. */
const THIRD_UP: HalfRows = {
  ...SECOND_UP,
  12: '....OOOOO...OO',
  13: '....OOOO...OO.',
  14: 'O..OOO.....OO.',
  15: 'O.OO.......OO.',
  16: 'OOO......O.OO.',
  17: '.O.......OOO..',
}

/** Every arm hangs, and the corners of the mouth with them. */
const DROOPING: HalfRows = {
  ...ARM_LOW,
  8: '.......O.....N',
  9: '.......O....N.',
  10: '.......O......',
  11: '...OOOOO......',
  12: '..OOOOO.OO..OO',
  13: '.OO.OO.OO..OO.',
  14: '.O..OO.OO..OO.',
  15: '.O..OO.OO..OO.',
  16: '.O..O..O...O..',
  17: '.O..O..O...O..',
}

export default createCreature({
  id: 'octopus',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Talk in meeting jargon: give a job to one of your arms, by its number, or hold a meeting about a trifle. The jargon ends in something small and physical. Number only arms, never remarks.',
  palette: {
    O: '#f0705a', // skin
    P: '#ffc3a0', // suckers
    N: '#ffc3a0', // siphon
    M: '#ffc3a0', // mouth
  },
  half: [
    '..........OOOO',
    '.OO.....OO....',
    'O..O...O......',
    'O.....O.......',
    'O.....O.......',
    'O.P...O.......',
    'O.....O.......',
    'O.P...O.......',
    'O......O...N..',
    'O.O....O....NN',
    '.O.....O......',
    '..OOOOOO......',
    '...OOOO.OO..OO',
    '..OO...OO..OO.',
    'O.OO...OO..OO.',
    'O.OO.O.OO..OO.',
    'OOO..OOO.O.OO.',
    '.O....O..OOO..',
    '..............',
    '..............',
  ],
  eye: { x: 9, y: 5 },
  mouthRow: 9,
  gait: 'float',
  menu: MENU,
  lines: LINES,
  foodIcon: '🦀',
  rarity: 3,
  nature: {
    stats: { debugger: 55, motivation: 90, roastMaster: 10, talker: 65, energy: 85, courage: 35 },
    bonus: { motivation: 20, energy: 20 },
    likes: 'rush', // eight arms, and something for each of them
    dislikes: 'longTurn', // the next meeting is waiting
    favourite: 'paella',
  },
  // It waves its arms in turn, from one side to the other, and then all of them.
  signature: [
    { left: ARM_UP, right: ARM_LOW, eyes: 'left', ms: 300 },
    { left: SECOND_UP, right: ARM_LOW, eyes: 'left', ms: 300 },
    { left: THIRD_UP, right: ARM_LOW, ms: 300 },
    { left: ARM_LOW, right: ARM_UP, ms: 300 },
    { left: ARM_LOW, right: SECOND_UP, eyes: 'right', ms: 300 },
    { left: ARM_LOW, right: THIRD_UP, eyes: 'right', ms: 300 },
    { left: THIRD_UP, right: THIRD_UP, eyes: 'smiling', ms: 800 },
  ],
  special: SPECIAL,
  reactions: REACTIONS,
  squashRow: 10,
  twitch: ARM_UP,
  sad: DROOPING,
})
