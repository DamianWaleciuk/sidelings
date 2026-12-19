import { both, halved } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { SceneStep, Special } from '../../model/scene'

const NO_ROW = '........................'
/** No head: it is a prop, as it turns on its own. */
const HEADLESS: HalfRows = { 0: '............', 1: '............', 2: '............', 3: '............', 4: '............', 5: '............', 6: '............', 7: '............', 8: '............', 9: '............', 10: '............', 11: '............' }
/** The wings held off, for balance. */
const FLARED: HalfRows = { ...HEADLESS, 12: 'O..OO.......', 13: 'OO.O..OO....', 14: '.OOO........', 15: '..OO.OO..OO.', 16: '...O........', 17: '...O......OO', 18: '...O..NNN...', 19: '...OOONNNNOO' }
const SPREAD: HalfRows = { ...HEADLESS, 9: 'OO............', 10: 'OOOO..........', 11: '.OOOOO........', 12: '..OOOOOO......', 13: '...OO.OO.OO...', 14: '....O..O......', 15: '.....OOO..OO..', 16: '.....O........', 17: '.....O......OO', 18: '.....O..NNN...', 19: '.....OOONNNNOO' }
/** The turns have gone down into the body: it is all aslant, and thin in the middle. */
const WRUNG: Grid = [
  NO_ROW, NO_ROW, NO_ROW, NO_ROW, NO_ROW, NO_ROW, NO_ROW, NO_ROW,
  '......OO....OO...O......',
  '.......O...OO...O.......',
  '........O.OO...O........',
  '........OOO....O........',
  '.......OOO....OOO.......',
  '......OOO....OO..O......',
  '.....OOO....OO....O.....',
  '.....OO....OO....OO.....',
  '.....O....OO....OOO.....',
  '....O....OO....OO..O....',
  '......NNN..OO..NNN......',
  '...OOONNNNOOOONNNNOOO...',
]
const WRUNG_MORE: Grid = [
  NO_ROW, NO_ROW, NO_ROW, NO_ROW, NO_ROW, NO_ROW, NO_ROW, NO_ROW,
  '......O..OO....OOO......',
  '.......OOO....OOO.......',
  '........O....OOO........',
  '........O...OO.O........',
  '.......O...OO...O.......',
  '......O...OO....OO......',
  '.....O...OO....OO.O.....',
  '.....O..OO....OO..O.....',
  '.....O.OO....OO...O.....',
  '....O.OO....OO....OO....',
  '......NNN..OO..NNN......',
  '...OOONNNNOOOONNNNOOO...',
]
/** Both wings take the head by its cheeks. */
const GRASP: HalfRows = { ...HEADLESS, 5: '.O............', 6: 'OOO...........', 7: 'OOO...........', 8: 'OOO...........', 9: 'OO............', 10: 'OO............', 11: 'OOO...........', 12: '.OOOO.........', 13: '..OOO..OOO....', 14: '.....O........', 15: '.....OOO..OO..', 16: '.....O........', 17: '.....O......OO', 18: '.....O..NNN...', 19: '.....OOONNNNOO' }

const TUFTS = ['O......................O', 'OOO..................OOO']
const props = () => ({
  front: [...TUFTS, '.OO.DDDDDD....DDDDDD.OO.', '.OOD......OOOO......DOO.', '.O.D......D..D......D.O.', '.O.D..EE..D..D..EE..D.O.', '.O.D..EE..D..D..EE..D.O.', '.O.D......D..D......D.O.', '.O..D....DNNNND....D..O.', '.O...DDDD.NNNN.DDDD...O.', '.O.........NN.........O.', '.OO........NN........OO.'],
  /** Nothing but white round the eyes. */
  aghast: [...TUFTS, '.OO.DDDDDD....DDDDDD.OO.', '.OOD.EEEE.OOOO.EEEE.DOO.', '.O.DEE..EED..DEE..EED.O.', '.O.DE....ED..DE....ED.O.', '.O.DE....ED..DE....ED.O.', '.O.DEE..EED..DEE..EED.O.', '.O..DEEEEDNNNNDEEEED..O.', '.O...DDDD.NNNN.DDDD...O.', '.O........N..N........O.', '.OO........NN........OO.'],
  dizzy: [...TUFTS, '.OO.DDDDDD....DDDDDD.OO.', '.OOD......OOOO......DOO.', '.O.D.E.E..D..D.E.E..D.O.', '.O.D..E...D..D..E...D.O.', '.O.D.E.E..D..D.E.E..D.O.', '.O.D......D..D......D.O.', '.O..D....DNNNND....D..O.', '.O...DDDD.NNNN.DDDD...O.', '.O.........NN.........O.', '.OO........NN........OO.'],
  turned: ['O.....................O.', 'OOO.................OOO.', '.OO.....DDDDDD..DDDD.OO.', '.O.....D......OD....DOO.', '.O.OO..D......D.D....DO.', '.O.....D..EE..D.D.EE.DO.', '.O.....D..EE..D.D.EE.DO.', '.O..OO.D......D.D....DO.', '.O......D....DNNND..D.O.', '.O.OO....DDDD.NNNNDD..O.', '.O.............NN.....O.', '.OO............NN....OO.'],
  aside: ['.....O..................', '.....OOO................', '.....OOOOO....DDDDDD....', '...OO.....OOOD......D...', '..O..OO......D......D...', '..O..........D..EE..D...', '..O.....OO...D..EE..NNN.', '..O..........D......NNNN', '..O..OO...OO..D....DNNN.', '..O............DDDD...N.', '..OO..OO.........O......', '...OO...........OO......'],
  back: [...TUFTS, '.OOOOOO..........OOOOOO.', '.O.....OOOOOOOOOO.....O.', '.O....................O.', '.O..OOO...OOOO...OOO..O.', '.O....................O.', '.O.....OOO....OOO.....O.', '.O....................O.', '.O..OOO...OOOO...OOO..O.', '.O....................O.', '.OO..................OO.'],
  blur: ['', '.OOOOOOOOOOOOOOOOOOOOOO.', 'OO.DDDDDDDD..DDDDDDDD.OO', 'O......................O', 'O..EEEEEEEEE..EEEEEEE..O', 'O......................O', 'O.EEEEEEE..EEEEEEEEEE..O', 'O......................O', 'OO.DDDDDDD..DDDDDDDDD.OO', '.O...NNNNNNNNNNNNNN...O.', '.O....................O.', '.OOO................OOO.'],
  blurred: ['', '.OOOOOOOOOOOOOOOOOOOOOO.', 'OO.DDDD..DDDDDDDD..DD.OO', 'O......................O', 'O.EEEEE..EEEEEEEEE..EE.O', 'O......................O', 'O..EEE..EEEEEEEE..EEEE.O', 'O......................O', 'OO.DDD..DDDDDDDDD..DD.OO', '.O....NNNNN..NNNNNN...O.', '.O....................O.', '.OOO................OOO.'],
  neck: ['......OO..OO..OO..OO....', '.....OO..OO..OO..OO.....', '....OO..OO..OO..OO......', '...OO..OO..OO..OO..OO...'],
  rope: ['.........OO.OO.O........', '........O.OO.OO.........', '.........OO.OO.O........', '.......OO.OO.OO.OO......'],
  feathers: ['....O...........O.......', 'O..OO......O....OO.....O', 'OO.........OO.........OO', '.O..........O.........O.'],
} satisfies Special['props'])

type Head = keyof ReturnType<typeof props>
/** The head turned so, down on the body or up on its neck. */
const turn = (head: Head, ms: number, body: HalfRows = HEADLESS, flip?: 'flip'): SceneStep => ({ ...both(body), eyes: 'none', over: [[head, 0, 4, flip]], ms })
const wound = (head: Head, ms: number, neck: 'neck' | 'rope', body: HalfRows, flip?: 'flip'): SceneStep => ({ eyes: 'none', over: [[neck, 0, 12], [head, 0, 0, flip]], ms, ...both(body) })
const wrung = (head: Head, ms: number, body: Grid, x: number, flip?: 'flip'): SceneStep => ({ ...halved(body), x, eyes: 'none', over: [[head, 0, 0, flip]], ms })

/** Turns its head right round, and again, as it is so good at it, until it is wound up like a spring. It lets go. */
export const ENCORE: Special = {
  props,
  steps: () => [
    { eyes: 'right', ms: 200 },
    turn('turned', 120, HEADLESS),
    turn('aside', 120, FLARED),
    // An owl can.
    turn('back', 240),
    turn('aside', 120, FLARED, 'flip'),
    turn('turned', 120, HEADLESS, 'flip'),
    { eyes: 'smiling', ms: 240 },
    turn('turned', 80, FLARED),
    wound('aside', 80, 'neck', FLARED),
    wound('back', 80, 'neck', SPREAD),
    wound('aside', 80, 'neck', SPREAD, 'flip'),
    wound('turned', 80, 'neck', FLARED, 'flip'),
    wound('front', 200, 'neck', FLARED),
    wound('turned', 100, 'rope', FLARED),
    wrung('aside', 120, WRUNG, 0),
    wrung('back', 140, WRUNG_MORE, 2),
    wrung('aside', 160, WRUNG, 0, 'flip'),
    wrung('turned', 200, WRUNG_MORE, -2, 'flip'),
    // Not one feather further.
    wrung('aghast', 280, WRUNG, 0),
    wrung('aghast', 80, WRUNG, 2),
    wrung('aghast', 80, WRUNG, -2),
    // And all the way back.
    wrung('blur', 80, WRUNG_MORE, 0),
    wound('blurred', 80, 'neck', SPREAD),
    wound('blur', 80, 'neck', FLARED),
    wound('blurred', 80, 'neck', SPREAD),
    { ...turn('blur', 80, SPREAD), lift: 4, over: [['blur', 0, 0], ['feathers', 0, 20]] },
    { ...turn('blurred', 80, FLARED), over: [['blurred', 0, 4], ['feathers', 0, 0]] },
    // Half a turn short.
    turn('back', 320),
    turn('back', 160, GRASP),
    turn('aside', 160, GRASP, 'flip'),
    turn('turned', 100, GRASP, 'flip'),
    turn('dizzy', 200, GRASP),
    turn('dizzy', 160, FLARED),
    { eyes: 'closed', ms: 160 },
    { ms: 160 },
  ],
}
