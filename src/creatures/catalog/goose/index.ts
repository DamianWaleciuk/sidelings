import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** Wings up beside the neck, the bill wide open and a tongue in it. */
const WINGS_UP: HalfRows = {
  0: 'O.......OOOO',
  1: 'OO....OO....',
  2: 'OOO..O..OO..',
  3: 'OOO..O......',
  4: '.OO..O......',
  5: 'OOOO.O......',
  6: 'OOOO.O......',
  7: '.OOO.O....NN',
  8: 'OOOO..O.NNNN',
  9: 'OOOO..O.NN..',
  10: '.OOOO.O.NNRR',
  11: 'OOOOO.O.NNRR',
  12: 'OOOOO..O.NNN',
  13: '.OOOOO.O....',
  14: '..OOOOOO....',
}

const WINGS_HALF: HalfRows = {
  8: 'O......ONNNN',
  9: 'OO.....ONNNN',
  10: 'OOO....O..NN',
  11: 'OOOO...O....',
  12: '.OOOO..O....',
  13: 'OOOOOO.O....',
  14: '.OOOOOOO....',
}

/** No frown, the bill on the breast and the wings on the ground. */
const DROOPING: HalfRows = {
  2: '.....O......',
  7: '.....O....NN',
  8: '.....O....NN',
  9: '.....O....NN',
  10: '.....O....NN',
  11: '.....O.....N',
  17: 'O..O........',
  18: 'O.O...NNN...',
  19: 'OOOOOONNNNOO',
}

export default createCreature({
  id: 'goose',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Speak in orders: every line holds a command, short and menacing, like a ransom note about something laughably small. Never ask nicely, never explain.',
  palette: {
    O: '#e4e9f2', // feathers
    P: '#e4e9f2', // not in the drawing: every palette has it
    E: '#7cc0ff', // eyes
    N: '#ff8c2e', // bill and feet
    M: '#ff8c2e', // mouth
    R: '#e8506a', // tongue
  },
  half: [
    '........OOOO',
    '......OO....',
    '.....O..OO..',
    '.....O......',
    '.....O......',
    '.....O......',
    '.....O....NN',
    '.....O....NN',
    '......O.NNNN',
    '.......ONNNN',
    '.......O..NN',
    '.......O....',
    '.......O....',
    '.......O....',
    '......OO....',
    '..OOOO......',
    '.O..O.......',
    'O...O.......',
    'O..O..NNN...',
    '.OOOOONNNNOO',
  ],
  eye: { x: 7, y: 4 },
  mouthRow: 11,
  gait: 'walk',
  step: {
    16: '..NNO.......',
    17: '..NN.O......',
    18: 'NNNN.O......',
    19: 'N.NN..OOOOOO',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🥪',
  rarity: 2,
  nature: {
    stats: { debugger: 5, motivation: 15, roastMaster: 75, talker: 35, energy: 85, courage: 95 },
    bonus: { energy: 20, courage: 20 },
    likes: 'sameFile', // always returns to the scene
    dislikes: 'docs', // nobody tells it what to do
    favourite: 'sandwich', // somebody else's
  },
  // Spreads its wings and hisses.
  signature: [
    { left: WINGS_HALF, right: WINGS_HALF, ms: 160 },
    { left: WINGS_UP, right: WINGS_UP, ms: 900 },
    { left: WINGS_HALF, right: WINGS_HALF, ms: 160 },
    { left: WINGS_UP, right: WINGS_UP, ms: 900 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 12,
  twitch: { 0: '....OO..OOOO' },
  sad: DROOPING,
})
