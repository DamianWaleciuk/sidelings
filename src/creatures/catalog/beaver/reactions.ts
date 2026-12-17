import { lay } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** An ear down and a tooth that points the wrong way. */
const CROOKED: HalfRows = {
  0: '.........OOOOO',
  1: '......OO......',
  2: '..OOOO........',
  3: '.O...O........',
  4: 'O...O.........',
  5: 'O..OO.........',
  6: '.OO...........',
  11: '..O........MM.',
  12: '...OO....WW...',
  13: '.....O..WW....',
  14: '....O..WW.....',
}

/** On this side the tail lies on the ground as if it had no air in it, and the tooth is a stump. */
const FLAT: HalfRows = {
  12: '...OO......WW.',
  13: '.....O........',
  14: '....O.........',
  15: '....O.........',
  16: 'DDDDO.........',
  17: '.D.DO.OOO.....',
  18: 'D.D.OO...O....',
  19: 'DDDD.OOOOOOOOO',
}

/** Two planks for a cross. The upright one is gnawed to a point at the top and thin in the middle, as only one animal does it. */
const CROSS: Grid = [
  '.............WW.............',
  '.............WW.............',
  '............WWWW............',
  '............WWWW............',
  '...HHHHHHHHHKKKKHHHHHHHHH...',
  '...HHHHHHHHHKKKKHHHHHHHHH...',
  '...HHHHHHHHHKKKKHHHHHHHHH...',
  '............KKKK............',
  '............KKKK............',
  '............KKKK............',
  '.............KK.............',
  '.............KK.............',
]
/** Planks in a low heap like its dam, with chips on it and a tail that did not fit in. */
const HEAP: Grid = [
  'W.........W.KKKK....DD.D.D..',
  '..HHHHHHHH..KKKK....D.D.DD..',
  '..HHHHHHHH..KKKK..W.DD.D.D..',
  'W...........KKKK....D.D.DD..',
  '.HHHHHHHHH.KKKKKKKK.HHHHHHH.',
  '.HHHHHHHHH.KKKKKKKK.HHHHHHH.',
  '............................',
  'HHHHH.HHHH.KKKK.KKKK.HHHHHHH',
]
const TAIL: Grid = ['.DDDD.', 'DDDDDD', 'DD.D.D', 'D.D.DD']

const props = {
  /** Looks and bites out of the hole that it made in the upright. */
  peep: ['        ', ' EE  EE ', ' EE  EE ', '        ', '        ', '  WWWW  ', '  W WW  ', '        '],
  bite: ['        ', '        ', ' EE  EE ', '        ', '  WWWW  ', '  W WW  ', '        ', 'W W  W W'],
  chips: ['W......W..W.', '..W.W......W', '.......W.W..', 'W..W........'],
  plank: ['HHH.........', '.HHHHH......', '...HHHHHH...', '......HHHHH.', '.........HHH'],
  stick: ['.KK.', '.KK.', 'KK..', 'KK..', '.KK.', '.KK.', 'KK..', 'KK..'],
  dust: ['..W..W......W....W......W...'],
} satisfies Reactions['props']

/** It gnaws through its cross, looks out, and throws the planks apart. */
export const REACTIONS: Reactions = {
  palette: { H: '#d9a866' },
  burst: {
    palette: { W: '#fff0b8', K: '#d08a45', L: '#5fc463', B: '#5cc8ff', R: '#ff7a6b' },
    // A leaf, a twig and a chip.
    bits: [['..LL', '.LLL', 'LL.L', 'L.L.'], ['K.K', 'KK.', '.K.', '.K.'], ['WWW.', 'W.WW', '.WWW']],
    way: 'fountain',
  },
  hurt: { left: CROOKED, right: FLAT },
  grave: [...lay(CROSS, TAIL, 20, 8), ...HEAP],
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 280 },
    { isGone: true, over: [['grave', 2, 0]], ms: 80 },
    { isGone: true, over: [['grave', -2, 0]], ms: 80 },
    { isGone: true, over: [['grave', 0, 0], ['bite', 10, 8], ['chips', 0, 2]], ms: 110 },
    { isGone: true, over: [['grave', 0, 0], ['peep', 10, 8], ['chips', 16, 4]], ms: 110 },
    { isGone: true, over: [['grave', 0, 0], ['bite', 10, 8], ['chips', 14, 0, 'flip']], ms: 110 },
    { isGone: true, over: [['grave', 0, 0], ['peep', 10, 8]], ms: 350 },
    { eyes: 'closed', mouth: 'open', lift: 4, over: [['plank', -6, 0], ['plank', 22, 0, 'flip'], ['stick', 0, 12], ['stick', 24, 12]], ms: 110 },
    { eyes: 'smiling', mouth: 'open', lift: 4, over: [['plank', -8, 0], ['plank', 24, 0, 'flip'], ['dust', 0, 21]], ms: 160 },
    { eyes: 'smiling', mouth: 'open', over: [['chips', 0, 0], ['chips', 16, 2]], ms: 400 },
    { ms: 220 },
  ],
}
