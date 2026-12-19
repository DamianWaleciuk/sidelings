import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** A limp hand hangs all the way down. */
const HAND_DOWN: HalfRows = {
  10: '...O........',
  11: '.OOO......NN',
  12: 'O...O....N..',
  13: 'O.O.O.......',
  14: 'O.O.O.......',
  15: '.O.O........',
  16: '..O..OOO...O',
  17: '..OOO...OOO.',
}

/** Its hem comes loose. */
const FRAYED: HalfRows = {
  14: '...O........',
  15: '............',
  16: '.O...O.O...O',
  17: '...O.....O..',
}

/** Nothing is left below the face, and the hands are going. */
const FADING: HalfRows = {
  9: '...O........',
  10: '.O..........',
  11: '...O......NN',
  12: '.O.....O.N..',
  13: '....O.......',
  14: '..O...O.....',
  15: '............',
  16: '...O....O..O',
  17: '......O.....',
}

/** A forehead, with dust under it. */
const FAINT: HalfRows = {
  5: '....O.......',
  6: '...O.OO.....',
  7: '............',
  8: '...O........',
  9: '............',
  10: '..O.......O.',
  11: '............',
  12: '....O.......',
  13: '.......O....',
  14: '............',
  15: '............',
  16: '.........O..',
  17: '............',
}

/** Only its eyes and brows still hang there. */
const GONE: HalfRows = {
  ...Object.fromEntries(Array.from({ length: 18 }, (_, row) => [row, '............'])),
  4: '........OO..',
  5: '.......O....',
  6: '.....OO.....',
}

export default createCreature({
  id: 'ghost',
  about: ABOUT,
  personality: PERSONALITY,
  manner: 'Say everything in the past tense, even what happens right now, as if you remembered it years later. Dry and wistful, never whining.',
  palette: {
    O: '#86c9b7', // outline
    P: '#86c9b7', // not in the drawing: every palette has it
    N: '#b79ae0', // mouth, shut
    M: '#b79ae0', // mouth
  },
  half: [
    '.........OOO',
    '.......OO...',
    '......O.....',
    '.....O......',
    '....O...OO..',
    '....O..O....',
    '...O.OO.....',
    '...O........',
    '...O........',
    '...O........',
    '.OOO........',
    'O.........NN',
    'O.OO.....N..',
    'OO.O........',
    '...O........',
    '..O.........',
    '.O...OOO...O',
    '.OOOO...OOO.',
    '............',
    '............',
  ],
  eye: { x: 6, y: 8 },
  mouthRow: 12,
  gait: 'float',
  menu: MENU,
  lines: LINES,
  foodIcon: '🕯️',
  rarity: 4,
  nature: {
    stats: { debugger: 100, motivation: 15, roastMaster: 55, talker: 65, energy: 35, courage: 100 },
    bonus: { debugger: 20, courage: 20 },
    likes: 'docs', // somebody will read them when everybody has left
    dislikes: 'refactor', // it knew the old names
    favourite: 'old-letter',
  },
  // Dissolves from below until only a look is left, and comes back.
  signature: [
    { left: FRAYED, right: FRAYED, ms: 450 },
    { left: FADING, right: FADING, ms: 400 },
    { left: FAINT, right: FAINT, ms: 400 },
    { left: GONE, right: GONE, eyes: 'closed', ms: 1100 },
    { left: FAINT, right: FAINT, eyes: 'left', ms: 350 },
    { left: FADING, right: FADING, eyes: 'right', ms: 350 },
    { left: FRAYED, right: FRAYED, ms: 350 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 14,
  twitch: HAND_DOWN,
  sad: HAND_DOWN,
})
