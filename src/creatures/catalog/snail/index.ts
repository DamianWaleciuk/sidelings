import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'

/** Going in: the head is gone already, the shell comes down to the ground. */
const DRAWING_IN: HalfRows = {
  0: '..............',
  1: '..............',
  2: '..........SSSS',
  3: '........SS....',
  4: '.......S......',
  5: '......S.......',
  6: '......S....SSS',
  7: '......S...S...',
  8: '..OO..S..S....',
  9: '...O..S..S..SS',
  10: '...O..S...S...',
  11: '...O...S...SSS',
  12: '..O.....S.....',
  13: '.O.......S....',
  14: 'O.........SSSS',
  15: 'OOOOOOOOSSSSSS',
}

/** All in: nothing but shell, with the eyes in the dark of it. The two sides make one spiral. */
const SHELL_LEFT: HalfRows = {
  0: '..............',
  1: '........SSSSSS',
  2: '....SSSS......',
  3: '..SS.......SSS',
  4: '.S.......SS...',
  5: '.S......S.....',
  6: 'S.......S....S',
  7: 'S......S....S.',
  8: 'S......S...S..',
  9: 'S......S...S..',
  10: 'S.......S...S.',
  11: '.S.......S...S',
  12: '.S........S...',
  13: '..SS.......SSS',
  14: '....SSSS......',
  15: '........SSSSSS',
}

const SHELL_RIGHT: HalfRows = {
  ...SHELL_LEFT,
  8: 'S......S....S.',
  9: 'S......S....S.',
  10: 'S.......S.....',
  11: '.S.......SSSSS',
  12: '.S............',
  13: '..S.....SSSSSS',
  14: '...SSSSS......',
  15: '....SSSSSSSSSS',
}

/** Stalks that hang over, each with its eye at the end. */
const WILTED: HalfRows = {
  3: '..OOO.S....SSS',
  4: '.O....S..SS...',
  5: '.O....S..S....',
  6: '.O....S..S..SS',
  7: '.O....S...S...',
  8: '.O.....S...SSS',
  9: '.O......S.....',
  10: '.O.......SSSSS',
  11: '.O....OOO.....',
  12: '..OOOO......NN',
  13: '.O............',
}

export default createCreature({
  id: 'snail',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'One short maxim at a time, never hurried: begin like old wisdom, then let it stroll off and end on something small, exact and softly absurd.',
  palette: {
    O: '#c3c977', // body and stalks
    P: '#c3c977', // not in the drawing: every palette has it
    N: '#c3c977', // mouth: as the body, whose foot is in the same characters
    M: '#c3c977', // mouth
    S: '#d9905f', // shell
  },
  half: [
    '..........SSSS',
    '........SS....',
    '.......S......',
    '......S....SSS',
    '......S..SS...',
    '......S..S....',
    '......S..S..SS',
    '......S...S...',
    '..OO...S...SSS',
    '...O....S.....',
    '...O.....SSSSS',
    '..OOOOOOO.....',
    '.O..........NN',
    'O.............',
    'O.............',
    '.OOOOOOOOOOOOO',
  ],
  eye: { x: 3, y: 5 },
  mouthRow: 12,
  gait: 'slither',
  menu: MENU,
  lines: LINES,
  foodIcon: '🥬',
  rarity: 1,
  nature: {
    stats: { debugger: 60, motivation: 50, roastMaster: 10, talker: 15, energy: 0, courage: 55 },
    likes: 'docs', // something to read on the way
    dislikes: 'rush',
    favourite: 'strawberry',
  },
  // Draws into its shell and peeps out, first to one side, then to the other.
  signature: [
    { left: DRAWING_IN, right: DRAWING_IN, eyes: 'closed', ms: 420 },
    { left: SHELL_LEFT, right: SHELL_RIGHT, eyes: 'closed', ms: 1800 },
    { left: SHELL_LEFT, right: SHELL_RIGHT, eyes: 'left', ms: 700 },
    { left: SHELL_LEFT, right: SHELL_RIGHT, eyes: 'right', ms: 700 },
    { left: DRAWING_IN, right: DRAWING_IN, eyes: 'closed', ms: 420 },
    { ms: 500 },
  ],
  squashRow: 14,
  twitch: {
    8: '...OO..S...SSS',
    9: '..OO....S.....',
  },
  sad: WILTED,
})
