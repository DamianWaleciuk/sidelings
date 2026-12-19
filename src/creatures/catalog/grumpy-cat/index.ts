import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

const EARS_BACK: HalfRows = {
  0: '..........',
  1: '..........',
  2: 'OOO.......',
  3: '.O.OOO....',
}

/** The tip of its tail, showing above the head. */
const TAIL_OUT: HalfRows = {
  ...EARS_BACK,
  0: '....OOO...',
  1: '...O...O..',
  2: 'OOO....O..',
  3: '.O.OOO.O..',
}

const TAIL_UP: HalfRows = {
  ...EARS_BACK,
  0: '......OO..',
  1: '.......O..',
  2: 'OOO....O..',
  3: '.O.OOO.O..',
}

export default createCreature({
  id: 'grumpy-cat',
  about: ABOUT,
  personality: PERSONALITY,
  palette: {
    O: '#8fa3bf', // outline, brows and whiskers
    P: '#e58fa0', // inside of the ears, which do not show: every palette has it
    E: '#f2c94c', // eyes
    N: '#e58fa0', // nose
    M: '#e58fa0', // mouth
  },
  half: [
    '..O.......',
    '..OO......',
    '..O.O.....',
    '..O..O....',
    '..O...OOOO',
    '..O.......',
    '.O..OOOO..',
    '.O......O.',
    '.O........',
    '.O........',
    'OO........',
    '.O.......N',
    'OO......MM',
    '.O.....M..',
    '..O.......',
    '...O......',
    '..O.......',
    '..O..OO...',
    '..O.O..O..',
    '...OOOOOOO',
  ],
  eye: { x: 4, y: 8 },
  mouthRow: 12,
  gait: 'walk',
  step: {
    16: '..O..OO...',
    17: '..O.O..O..',
    18: '...O.OO...',
    19: '....O..OOO',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🐟',
  rarity: 4,
  nature: {
    stats: { debugger: 65, motivation: 0, roastMaster: 100, talker: 90, energy: 40, courage: 75 },
    bonus: { roastMaster: 20, talker: 20 },
    likes: 'testsFailed', // it said so from the start
    dislikes: 'thanks',
    favourite: 'lemon', // as sour as itself
  },
  // Lays its ears back, glares and lashes its tail.
  signature: [
    { left: EARS_BACK, right: EARS_BACK, eyes: 'boredLeft', ms: 600 },
    { left: EARS_BACK, right: TAIL_UP, eyes: 'boredLeft', ms: 180 },
    { left: EARS_BACK, right: TAIL_OUT, eyes: 'boredLeft', ms: 320 },
    { left: EARS_BACK, right: TAIL_UP, eyes: 'boredLeft', ms: 180 },
    { left: TAIL_UP, right: EARS_BACK, eyes: 'boredRight', ms: 180 },
    { left: TAIL_OUT, right: EARS_BACK, eyes: 'boredRight', ms: 320 },
    { left: TAIL_UP, right: EARS_BACK, eyes: 'boredRight', ms: 180 },
    { left: EARS_BACK, right: EARS_BACK, eyes: 'closed', ms: 700 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 16,
  twitch: EARS_BACK,
  sad: EARS_BACK,
})
