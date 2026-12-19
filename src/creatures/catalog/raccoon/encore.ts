import { both, mirrored } from '../../model/scene'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** The ears flat under what it has on its head, and flung about. */
const EARS_FLAT: HalfRows = { 0: '............', 1: '............', 2: '.OOO..OOOOOO', 3: 'O...OO......' }
const EARS_OUT: HalfRows = { 0: '..............', 1: 'OOOO..........', 2: '.OO.OO..OOOOOO', 3: '..OO..OO......' }
/** Both paws up beside the head. */
const PAWS_UP: HalfRows = { 3: 'OO............', 4: 'OOOO........KK', 5: 'OO.O..KKKK..KK', 6: 'OO.O.KKKKKK..K', 7: 'OOO.KKKK......', 8: 'OOO.KKKK......', 9: 'OOO.KKKK......', 10: '.OO.KKKK....NN', 11: '.OOO.KKK.....N' }
/** One paw out to the side, with something in it. */
const PAW_OUT: HalfRows = { ...EARS_FLAT, 5: 'OOOO..KKKK..KK', 6: 'OOOO.KKKKKK..K', 7: 'OOO.KKKK......', 8: '.OO.KKKK......', 9: '.OO.KKKK......' }

const props = () => ({
  /** Blank at its sides, so that the body stays behind it. */
  bin: [
    '   CCCCCCCCCCCCCCCCCCCCCC   ', '   CCCCCCCCCCCCCCCCCCCCCC   ', '     C  CC  CC  CC  CC C    ', '     C  CC  CC  CC  CC C    ',
    '     C  CC  CC  CC  CC C    ', '     C  CC  CC  CC  CC C    ', '     C  CC  CC  CC  CC C    ', '     CCCCCCCCCCCCCCCCCCC    ',
  ],
  lid: mirrored(['..........CC', '....CCCCCCCC', '..CCCCCCCCCC']),
  rump: [
    '..KKKK..........', '.KKKKKK.........', '.KKKKKK.........', '.KKKKKK...OO....', '..OOOOOO..OOO.OO', '..OOOOOO..OO.OOO', '..OOOOOO..OO.OO.', '...OOOOO..OO.OO.',
    '...KKKKKK.OO.OO.', '....KKKKK.OOOOO.', '....KKKKKOOOOOO.', '....OOOOOOOOOOOO', '...OOOOOOOOOOOOO', '...OOOOOOOOOOOOO', '..OOOOOOOOOOOOOO', '..OOOOOOOOOOOOOO',
  ],
  // What others are done with.
  boot: ['.YYYYY......', '.YYYYY......', '..YYYY......', '..YYYYY.....', '..YYYYYYYY..', '..YYYYYYYYYY', '..YYY..YYYYY'],
  plunger: ['.....WW.....', '.....WW.....', '.....WW.....', '.....WW.....', '....RRRR....', '..RRRRRRRR..', '.RRRRRRRRRR.', '.RRRRRRRRRR.'],
  can: ['.IIIIII.', 'IIIIIIII', 'IIIIIIII', 'IIIIIIII', 'RRRRRRRR', 'RRRRRRRR', 'RRRRRRRR', 'RRRRRRRR', 'IIIIIIII', 'IIIIIIII', 'IIIIIIII', '.IIIIII.'],
  scraps: ['..YY....RR........WW....YY..', '..YY....RR..GG....WW....YY..', '......WW....GG..RR....GG....', '......WW........RR....GG....'],
  heap: ['..YY', 'RRYY', 'RRWW', 'RRWW'],
  sparks: ['W....W..W....W', '.W..W....W..W.', '..W........W..', '...W......W...'],
  rays: mirrored(['Y......Y....', '.Y.....Y...Y', '..Y.....Y..Y', '...Y....Y..Y', '............', 'YY..........', '..YY........', '............']),
  crown: ['I......II......I', 'II....IIII....II', 'III..IIIIII..III', 'IIIIIIIIIIIIIIII', 'RRRRRRRRRRRRRRRR', 'RRRRRRRRRRRRRRRR', 'RRRRRRRRRRRRRRRR', 'IIIIIIIIIIIIIIII'],
  fork: ['I..I', 'I..I', 'I..I', 'IIII', '.II.', '.II.', '.II.', '.II.'],
  speared: ['.C..C.', '..CC..', '.CCCC.', '.RRRR.', 'RRRRRR', 'RRRRRR', 'RRRRRR', '.RRRR.'],
  tomato: ['..C..C..', '...CC...', '..CCCC..', '.RRRRRR.', 'RRRRRRRR', 'RRRRRRRR', 'RRRRRRRR', '.RRRRRR.'],
} satisfies Special['props'])

const BIN: Placed = ['bin', -2, 16]
const HEAPS: Placed[] = [['heap', -2, 20], ['heap', 22, 20, 'flip']]
/** What fell out of the crown, on the fork. */
const ORB: Placed[] = [['fork', -2, 8], ['speared', -2, 0]]
/** Head first in the bin, only its tail and its feet are out. */
const dives = (flip: 'flip' | undefined, trash: readonly Placed[]): SceneStep => ({ isGone: true, over: [['rump', 4, 0, flip], BIN, ...trash], ms: 100 })
/** Nobody to be seen, and the bin shakes. */
const shakes = (x: number, over: readonly Placed[], ms: number): SceneStep => ({ isGone: true, over: [...over, ['bin', x - 2, 16], ...HEAPS], ms })

/** Dives into a bin and tries on what it finds. With a tin can it goes back in, and comes out a king. There was still a tomato in it. */
export const ENCORE: Special = {
  palette: { C: '#4fa77a', I: '#d3dbe8', R: '#ff5a4d' },
  props,
  steps: () => [
    { eyes: 'left', lift: 4, over: [['lid', 0, 13], BIN], ms: 160 },
    { eyes: 'right', lift: 4, over: [['lid', 0, 13], BIN], ms: 120 },
    { ...both(PAWS_UP), eyes: 'smiling', over: [['lid', 0, 2], BIN], ms: 200 },
    dives(undefined, []),
    dives('flip', [['scraps', -2, 0]]),
    dives(undefined, [['scraps', -2, 4, 'flip'], ...HEAPS]),
    // Not quite the thing.
    { ...both(EARS_FLAT), eyes: 'boredLeft', over: [['boot', 6, 0], BIN, ...HEAPS], ms: 240 },
    { left: EARS_OUT, right: EARS_FLAT, eyes: 'closed', over: [['boot', 16, 0], BIN, ...HEAPS], ms: 80 },
    dives('flip', [['scraps', -2, 0], ...HEAPS]),
    dives(undefined, [['scraps', -2, 0, 'flip'], ...HEAPS]),
    { ...both(EARS_FLAT), eyes: 'boredRight', over: [['plunger', 6, 0], BIN, ...HEAPS], ms: 240 },
    { left: EARS_FLAT, right: EARS_OUT, eyes: 'closed', over: [['plunger', -6, 0], BIN, ...HEAPS], ms: 80 },
    dives('flip', [['scraps', -2, 4], ...HEAPS]),
    { ...both(PAWS_UP), lift: -4, over: [['can', 8, 0], BIN, ...HEAPS], ms: 240 },
    { left: PAW_OUT, eyes: 'left', over: [['can', -6, 0], BIN, ...HEAPS], ms: 120 },
    { left: PAW_OUT, eyes: 'right', over: [['can', -6, 0], BIN, ...HEAPS], ms: 120 },
    // And back in with it.
    { ...both(EARS_FLAT), eyes: 'smiling', lift: -8, over: [BIN, ...HEAPS], ms: 100 },
    shakes(-2, [['sparks', 5, 12]], 80),
    shakes(2, [['sparks', 5, 8]], 80),
    shakes(-2, [['sparks', 5, 10, 'flip']], 80),
    shakes(0, [], 200),
    shakes(0, [['rays', 0, 8]], 120),
    // All rise.
    { ...both(EARS_FLAT), eyes: 'closed', lift: -8, over: [['crown', 4, 7], BIN, ...HEAPS], ms: 120 },
    { ...both(EARS_FLAT), eyes: 'closed', over: [['rays', 0, 0], ['crown', 4, 0], BIN, ...HEAPS], ms: 160 },
    { left: PAW_OUT, right: EARS_FLAT, eyes: 'smiling', over: [['fork', -2, 0], ['crown', 4, 0], BIN, ...HEAPS], ms: 280 },
    { left: PAW_OUT, right: EARS_FLAT, eyes: 'closed', over: [['fork', -2, 0], ['crown', 4, 0], BIN, ...HEAPS], ms: 160 },
    // It was not quite empty.
    { left: PAW_OUT, right: EARS_FLAT, over: [['fork', -2, 0], ['crown', 14, 0], ['tomato', 6, 4], BIN, ...HEAPS], ms: 200 },
    { ...both(EARS_FLAT), eyes: 'closed', over: [['crown', 4, 0], ['tomato', 8, 8], BIN, ...HEAPS], ms: 120 },
    { left: PAW_OUT, right: EARS_OUT, eyes: 'left', over: [['crown', 6, 0], ...ORB, BIN, ...HEAPS], ms: 200 },
    { left: PAW_OUT, right: EARS_FLAT, eyes: 'smiling', over: [['crown', 6, 0], ...ORB, BIN, ...HEAPS], ms: 240 },
    { left: PAW_OUT, right: EARS_FLAT, eyes: 'none', over: [['crown', 4, 8], ...ORB, BIN, ...HEAPS], ms: 200 },
    { eyes: 'smiling', over: [['crown', 4, 16]], ms: 160 },
    { ms: 120 },
  ],
}
