import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** Going in: the stalks are short already. */
const DRAWING_IN: HalfRows = {
  0: '.................SSSSSS.....',
  1: '...............SS......SS...',
  2: '..............S..........S..',
  3: '.............S....SSSS....S.',
  4: '..OO...OO....S..SS....SS..S.',
  5: '..OO...OO...S..S........S..S',
}

/** All in: the shell comes down to the ground, with the eyes in the dark under its rim. */
const INSIDE: HalfRows = {
  0: '............................',
  1: '............................',
  2: '............................',
  3: '............................',
  4: '.................SSSSSS.....',
  5: '...SSSSSSSSS...SS......SS...',
  6: '..S...........S..........S..',
  7: '.S...........S....SSSS....S.',
  8: 'S............S..SS....SS..S.',
  9: 'S...........S..S........S..S',
  10: 'S...........S..S...SS...S..S',
  11: 'S...........S.S...S..S...S.S',
  12: 'S...........S.S...S..S...S.S',
  13: 'S...........S.S...S.....S..S',
  14: 'S...........S..S...SSSSS..SS',
  15: 'S...........S...S........S.S',
  16: 'S............S...SS....SS.S.',
  17: '.S...........SS....SSSS...S.',
  18: '..SS...........SS......SS...',
  19: '....SSSSSSSS.....SSSSSS.....',
}

/** Stalks that hang over, and a mouth that does too. */
const WILTED: HalfRows = {
  0: '.................SSSSSS.....',
  1: '...............SS......SS...',
  2: '..OO....OO....S..........S..',
  3: '.O..O..O..O..S....SSSS....S.',
  4: 'OO..O..O..OO.S..SS....SS..S.',
  5: 'OO..O..O..OOS..S........S..S',
  12: 'O..........O.S...SS....SS.S.',
  13: 'O..........O.SS....SSSS...S.',
  16: 'O....OO....OOOOOOOOOOOOOOO..',
  17: 'O...O..O..................O.',
}

export default createCreature({
  id: 'snail',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Never hurried, late for everything, and you take that for wisdom. Speak plainly to the person, who rushes for no reason. Only now and then a short maxim, and it ends on your own slowness.',
  palette: {
    O: '#c3c977', // body and stalks
    P: '#c3c977', // not in the drawing: every palette has it
    N: '#c3c977', // mouth
    M: '#c3c977', // mouth
    S: '#d9905f', // shell
  },
  // Seen from the side: the head with its stalks on the left, the shell on the right.
  half: [
    '..OO...OO........SSSSSS.....',
    '..OO...OO......SS......SS...',
    '...O....O.....S..........S..',
    '...O....O....S....SSSS....S.',
    '....O....O...S..SS....SS..S.',
    '....O....O..S..S........S..S',
    '..OOOOOOOO..S..S...SS...S..S',
    '.O........O.S.S...S..S...S.S',
    'O..........OS.S...S..S...S.S',
    'O..........OS.S...S.....S..S',
    'O..........OS..S...SSSSS..SS',
    'O..........OS...S........S.S',
    'O...N..N...O.S...SS....SS.S.',
    'O....NN....O.SS....SSSS...S.',
    'O..........O...SS......SS...',
    'O..........O.....SSSSSS.....',
    'O..........OOOOOOOOOOOOOOO..',
    'O.........................O.',
    'O..........................O',
    '.OOOOOOOOOOOOOOOOOOOOOOOOOO.',
  ],
  faceWidth: 12,
  eye: { x: 3, y: 9 },
  mouthRow: 12,
  gait: 'slither',
  menu: MENU,
  lines: LINES,
  foodIcon: '🥬',
  rarity: 1,
  nature: {
    stats: { debugger: 100, motivation: 70, roastMaster: 10, talker: 45, energy: 0, courage: 55 },
    bonus: { debugger: 40 },
    likes: 'docs', // something to read on the way
    dislikes: 'rush',
    favourite: 'strawberry',
  },
  // Draws into its shell and peeps out, first to one side, then to the other.
  signature: [
    { left: DRAWING_IN, eyes: 'closed', ms: 420 },
    { left: INSIDE, eyes: 'closed', ms: 1800 },
    { left: INSIDE, eyes: 'left', ms: 700 },
    { left: INSIDE, eyes: 'right', ms: 700 },
    { left: DRAWING_IN, eyes: 'closed', ms: 420 },
    { ms: 500 },
  ],
  special: SPECIAL,
  reactions: REACTIONS,
  squashRow: 17,
  twitch: {
    0: '.......OO........SSSSSS.....',
    1: '.OO....OO......SS......SS...',
    2: '.OO.....O.....S..........S..',
    3: '..O.....O....S....SSSS....S.',
    4: '...O.....O...S..SS....SS..S.',
  },
  sad: WILTED,
})
