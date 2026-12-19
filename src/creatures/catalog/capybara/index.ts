import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** Up to the chin in hot water. */
const WATER: HalfRows = {
  9: '.WWW..WWW..WWW..WWW..WWW',
  10: 'W...WW...WW...WW...WW...',
  11: '........................',
  12: '........................',
  13: '........................',
  14: '..W.....W.....W.....W...',
  15: 'WWWWWWWWWWWWWWWWWWWWWWWW',
}

/** The steam over its back, which curls one way and then the other. */
const BATH: HalfRows = {
  ...WATER,
  0: '..........OO.........S.S',
  1: '.........O..O.......S.S.',
  2: '..OOOOOOOO...OOOOO...S.S',
  3: '.O................OOS.S.',
}

const BATH_LATER: HalfRows = {
  ...WATER,
  0: '..........OO........S.S.',
  1: '.........O..O........S.S',
  2: '..OOOOOOOO...OOOOO..S.S.',
  3: '.O................OO.S.S',
  9: 'WW..WWW..WWW..WWW..WWW..',
  10: '..WW...WW...WW...WW...WW',
}

/** The ear laid flat along its head. */
const EAR_BACK: HalfRows = {
  0: '........................',
  1: '..........OOOO..........',
  2: '..OOOOOOOO....OOOO......',
}

export default createCreature({
  id: 'capybara',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Drowsy and in no hurry: half a sentence on the trouble, as if on the weather, then some small comfort for it, a new one each time. Whatever comes up is welcome as a guest. Give no wisdom.',
  palette: {
    O: '#c9935f', // outline
    P: '#c9935f', // not in the drawing: every palette has it
    N: '#c9935f', // not in the drawing: its nose is dark (D)
    M: '#c9935f', // mouth
    D: '#7a4b2c', // its nose and the strokes of its fur
    A: '#ff9f2e', // orange, in its scenes
    W: '#6cc3dc', // hot water
    S: '#c9d6de', // steam
  },
  // Seen from the side: a blunt muzzle with a dark nose on the left, a small ear, a round back with its fur and a haunch on the right.
  half: [
    '..........OO............',
    '.........O..O...........',
    '..OOOOOOOO...OOOOO......',
    '.O................OO....',
    'O...................O...',
    'D.DD.................O..',
    'DDDD..........D.D.....O.',
    'DDD..........D.D.......O',
    '.O.....................O',
    '..OO.........O.........O',
    '....O.......O.....OOO..O',
    '....O......O....OO...O.O',
    '....O..........O......OO',
    '....O...O.....O.......OO',
    '....O...O.....O.......OO',
    '....OOOOOOOOOOOOOOOOOOOO',
  ],
  faceWidth: 14,
  hasOneEye: true,
  hasEyeLine: true,
  eye: { x: 6, y: 5 },
  mouthRow: 9,
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '🍊',
  rarity: 3,
  nature: {
    stats: { debugger: 75, motivation: 70, roastMaster: 15, talker: 70, energy: 10, courage: 100 },
    bonus: { courage: 40 },
    likes: 'longTurn', // the longer it takes, the longer it soaks
    dislikes: 'rush',
    favourite: 'orange',
  },
  // Sinks into hot water up to the chin and half shuts its eyes.
  signature: [
    { left: BATH, eyes: 'boredLeft', ms: 900 },
    { left: BATH_LATER, eyes: 'boredLeft', ms: 900 },
    { left: BATH, eyes: 'closed', ms: 1200 },
    { left: BATH_LATER, eyes: 'closed', ms: 1200 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 8,
  twitch: {
    0: '...........OO...........',
    1: '..........O..O..........',
    2: '..OOOOOOOOO...OOOO......',
  },
  sad: EAR_BACK,
})
