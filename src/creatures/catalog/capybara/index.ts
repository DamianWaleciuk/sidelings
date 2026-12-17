import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** Up to the chin in hot water. */
const WATER: HalfRows = {
  9: '...O....N.NNNN',
  10: '...O....NN.NNN',
  11: '...O.....NNNNN',
  12: 'W.............',
  13: '.WW.WWW.WWW.WW',
  14: '...W...W...W..',
  15: 'WWWWWWWWWWWWWW',
}

/** The steam beside its ears, which curls one way and then the other. */
const BATH: HalfRows = {
  ...WATER,
  1: 'S.OO......AAAA',
  2: '.SOOOOOOO.AAAA',
  3: '.SO.O......AAA',
  4: 'S...O.........',
  5: 'S...O.........',
  6: '.S..O.........',
}

const BATH_LATER: HalfRows = {
  ...WATER,
  0: '.S.........AAA',
  1: '.SOO......AAAA',
  2: 'S.OOOOOOO.AAAA',
  3: 'S.O.O......AAA',
  4: '.S..O.........',
  5: '.S..O.........',
  13: 'W.WWW.WWW.WWW.',
  14: '.W...W...W...W',
}

const EARS_DOWN: HalfRows = {
  1: '..........AAAA',
  2: '....OOOOO.AAAA',
  3: '.OOOO......AAA',
  4: '.OO.O.........',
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
    N: '#c9935f', // nose: of one colour with the outline, so that no character is shared by two
    M: '#c9935f', // mouth
    A: '#ff9f2e', // orange on its head
    W: '#6cc3dc', // hot water
    S: '#c9d6de', // steam
  },
  half: [
    '...........AAA',
    '..OO......AAAA',
    '..OOOOOOO.AAAA',
    '..O.O......AAA',
    '....O.........',
    '....O.........',
    '....O.........',
    '...O..........',
    '...O....NNNNNN',
    '.OOO....N.NNNN',
    'O..O....NN.NNN',
    'O..O.....NNNNN',
    'O..O...N.....N',
    'O..O....NNNN..',
    'O...O.........',
    'OOOO.OOOOOOOOO',
  ],
  eye: { x: 7, y: 5 },
  mouthRow: 12,
  gait: 'walk',
  step: {
    8: 'OOOO....NNNNNN',
    9: 'OOOO....N.NNNN',
    10: 'OO.O....NN.NNN',
    11: '.O.O.....NNNNN',
    12: '..OO...N.....N',
    13: '...O....NNNN..',
    14: '....O.........',
    15: '.....OOOOOOOOO',
  },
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
  // Sinks into hot water and half shuts its eyes, the orange still on its head.
  signature: [
    { left: BATH, right: BATH, eyes: 'boredLeft', ms: 900 },
    { left: BATH_LATER, right: BATH_LATER, eyes: 'boredLeft', ms: 900 },
    { left: BATH, right: BATH, eyes: 'closed', ms: 1200 },
    { left: BATH_LATER, right: BATH_LATER, eyes: 'closed', ms: 1200 },
  ],
  special: SPECIAL,
  reactions: REACTIONS,
  squashRow: 14,
  twitch: EARS_DOWN,
  sad: {
    ...EARS_DOWN,
    8: '...O......NNNN',
    9: '.OOO......NNNN',
    10: 'O..O......NNNN',
    11: 'O..O.......NNN',
    12: 'O..O....NNNN.N',
    13: 'O..O...N......',
  },
})
