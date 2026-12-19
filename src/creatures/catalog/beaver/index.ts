import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** The flat tail behind its back, held up to strike. */
const TAIL_UP: HalfRows = {
  0: '..DDD....OOOOO',
  1: '.D.D.D.OO.....',
  2: 'D.D.D.O.......',
  3: 'DD.D.DO.......',
  4: 'D.D.D.O.......',
  5: 'DD.D.DO.......',
  6: 'D.D.D.O.......',
  7: 'DD.D.DO.....NN',
  8: 'D.D.D.O....NNN',
  9: 'DD.D.DO.......',
  10: '.D.D.DO...M...',
  11: '..D.D.O....MM.',
  12: '...DDDO....WW.',
  13: '....DDO....WW.',
  14: '....DDO....WW.',
  15: '....DDO.......',
  16: '.....DO.......',
  17: '......O.OOO...',
  18: '......OO...O..',
  19: '.......OOOOOOO',
}

/** And flat on the ground, with what it throws up. */
const TAIL_DOWN: HalfRows = {
  11: '..OO.......MM.',
  12: 'S...OO.....WW.',
  13: '..S...OO...WW.',
  14: 'S..S....O..WW.',
  15: '.S......O.....',
  16: '.DDDDDD.O.....',
  17: 'D.D.D.DDO.OOO.',
  18: 'DD.D.D.DOO...O',
  19: '.DDDDDD..OOOOO',
}

/** What is left in front once the tail is behind. */
const TAIL_GONE: HalfRows = {
  16: '....O.........',
  17: '....O.OOO.....',
  18: '....OO...O....',
  19: '.....OOOOOOOOO',
}

const EARS_DOWN: HalfRows = {
  1: '.......OO.....',
  2: '...OOOO.......',
  3: '.OO..O........',
  4: 'O...OO........',
  5: '.OOO..........',
}

export default createCreature({
  id: 'beaver',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Gasp at what you see as at a wonder of nature, then judge it as a dam. Rarely, and not if an earlier line of yours has it, cry the Polish "kurwa" for joy, never at the person.',
  palette: {
    O: '#c98a55', // outline
    P: '#e0707a', // inside of the ears, which does not show: every palette has it
    N: '#e0707a', // nose
    M: '#e0707a', // mouth
    W: '#f8e9b0', // teeth
    D: '#9a8fa8', // tail
    S: '#5cc8ff', // splashes
  },
  // The lip is parted: in one piece it joins the teeth as it breathes out, a row lower, and takes their colour.
  half: [
    '.........OOOOO',
    '..OOO..OO.....',
    '.O...OO.......',
    '.O............',
    '..OO..........',
    '...O..........',
    '..O...........',
    '..O.........NN',
    '.O.........NNN',
    '.O............',
    '.O........M...',
    '..O........MM.',
    '...OO......WW.',
    '.....O.....WW.',
    '....O......WW.',
    '....O.........',
    '....O....DDDDD',
    '....OOO.D.D.D.',
    '....O..ODD.D.D',
    '.....OO..DDDDD',
  ],
  eye: { x: 8, y: 5 },
  mouthRow: 9,
  gait: 'walk',
  step: {
    12: '...O.......WW.',
    13: '.OO........WW.',
    14: 'O..........WW.',
    15: 'O...OO........',
    16: '.OOO..O..DDDDD',
    17: '.......OD.D.D.',
    18: '........DD.D.D',
    19: '.........DDDDD',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🪵',
  rarity: 4,
  nature: {
    stats: { debugger: 15, motivation: 95, roastMaster: 50, talker: 65, energy: 85, courage: 60 },
    bonus: { motivation: 20, energy: 20 },
    likes: 'release', // the water is let in
    dislikes: 'refactor', // somebody moved its sticks
    favourite: 'log',
  },
  // Lifts its flat tail and slaps the ground with it, twice.
  signature: [
    { left: TAIL_GONE, right: TAIL_UP, eyes: 'left', ms: 600 },
    { left: TAIL_GONE, right: TAIL_DOWN, eyes: 'closed', ms: 220 },
    { left: TAIL_GONE, right: TAIL_UP, eyes: 'left', ms: 300 },
    { left: TAIL_GONE, right: TAIL_DOWN, eyes: 'closed', ms: 220 },
    { left: TAIL_GONE, right: TAIL_DOWN, eyes: 'smiling', ms: 800 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 15,
  twitch: {
    1: '.......OO.....',
    2: '.OOOOOO.......',
    3: 'O.............',
    4: '.OOO..........',
  },
  sad: EARS_DOWN,
})
