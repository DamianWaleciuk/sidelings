import { both, mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Placed, Special } from '../../model/scene'

/** Every spine as far out as it goes. */
const ALARMED: HalfRows = {
  0: '....O...O..O', 1: '.O..OO..OO.O', 2: '..O..O.O..O.', 3: '..OO..O.....', 4: 'O.O.........', 5: 'OOO.F.......', 6: '..O.F.......', 7: '.OOOO.F.......', 8: '..O..FF.....',
  9: 'OOOOO....FF...', 10: '..O......FNN', 11: 'OOO........N', 12: '..O.........',
}
/** The spines are laid down, as nobody has ever seen them. */
const SMOOTH: HalfRows = {
  0: '............', 1: '......OOOOOO', 2: '....OO......', 3: '...O...O...O', 4: '..O.........', 5: '..O.F.......', 6: '.O..F.......', 7: '.O..F.......', 8: '.O...FF.....',
  9: '.O.....FF...', 10: '.O.......FNN', 11: '.O.........N', 12: '.O..........', 13: '.OO.OOO.....',
}
/** A paw held out. */
const REACHING: HalfRows = { ...SMOOTH, 10: '.OOO.......FNN', 11: 'OOOOO........N', 12: 'OOOO..........' }
/** One of them will not stay down. */
const ONE_UP: HalfRows = { ...SMOOTH, 3: 'OO.O...O...O', 4: '.OOO........' }
/** Blown over, to the right on both sides. */
const BLOWN_LEFT: HalfRows = {
  0: '.....OO..OO.', 1: '....O..OO..O', 2: '...O........', 3: '..O..OO..OO.', 4: '..O.........', 5: '..O.F.......', 6: '..O.F.......', 7: '..O.F.......', 8: '..O..FF.....',
  9: '..O....FF...', 10: '..O......FNN', 11: '..O........N', 12: '..O.........',
}
const BLOWN_RIGHT: HalfRows = {
  0: 'OO..........', 1: '.OOO..OO....', 2: '...OOOO.OOO.', 3: 'OO..........', 4: '.OOO........', 5: '..OOF.......', 6: 'OO..F.......', 7: '.OOOF.......', 8: '...O.FF.....',
  9: 'OO.....FF...', 10: '.OOO.....FNN', 11: '...O.......N', 12: '..O.........',
}

/** A balloon with a face of holes, its knot and the string it trails. */
const balloon = (face: Grid, sway: Grid): Grid => ['...RRRRRR...', '..RRRRRRRR..', '.RRRRRRRRRR.', '.RRRRRRRRRR.', ...face, '..RRRRRRRR..', '....RRRR....', '.....RR.....', ...sway]
const TRAILS: Grid = ['', '.....S......', '......S.....', '......S.....', '.....S......', '....S.......']
const SWINGS: Grid = ['', '.....S......', '....S.......', '....S.......', '.....S......', '......S.....']
const GLAD: Grid = ['RR  RRRR  RR', 'RR  RRRR  RR', 'RRRRRRRRRRRR', 'RR RRRRRR RR', '.RR      RR.']
const SORRY: Grid = ['RR  RRRR  RR', 'RR  RRRR  RR', 'RRRRRRRRRRRR', 'RRR      RRR', '.R RRRRRR R.']
const AGHAST: Grid = ['RR  RRRR  RR', 'RR  RRRR  RR', 'RR  R  R  RR', 'RRRR    RRRR', '.RRRR  RRRR.']
/** Of another family. */
const blue = (grid: Grid): Grid => grid.map(row => row.replaceAll('R', 'K'))

/** A quarter of a bang as large as the frame. */
const BANG: Grid = [
  'R............R', 'RR....R.....RR', '.RRR..RR....RR', '..RRRRRRR..RRR', '...RRRRRRRRRRR', '....RRRRSSSSSS', '....RRRSSSSSSS', '..RRRRRSSSSSSS', 'RRRRRRSSSSSSSS', '..RRRRSSSSSSSS',
]

const props = () => ({
  glad: balloon(GLAD, TRAILS),
  gladSwings: balloon(GLAD, SWINGS),
  sorry: balloon(SORRY, TRAILS),
  sorrySwings: balloon(SORRY, SWINGS),
  /** Cheek to cheek, with its eyes shut. */
  hugs: ['...RRRRRRR..', '..RRRRRRRRR.', '.RRRRRRRRRRR', 'RRRRRRRRRRRR', 'RR   RR   RR', 'R RRR  RRR R', 'RRRRRRRRRRRR', 'RR RRRRRR RR', 'RRR      RRR', 'RRRRRRRRRRRR', '.RRRRRRRRRR.', '....RRRR....', '.....RR.....', ...SWINGS],
  aghast: balloon(AGHAST, TRAILS),
  /** Stuck in the side of the balloon's head, clear round it so that it stays thin. */
  spine: ['S ..', ' S..', ' S..', '..S ', '..S ', '.. S', '.. S', '...S'],
  bang: mirrored([...BANG, ...[...BANG].reverse()]),
  shreds: ['RR.......................RR.', '.RRR......RR........RR..RR..', '..R........RR......RR.......', '............................', 'R.....R..............R.....R', 'RRR..RR.....RR.......RR..RRR', '.R..........R...........R...'],
  scraps: ['..RR....................RR..', '.RRR.....................RR.', '........RR........R.........', '.........R.......RR.........'],
  string: ['......SSS.....SSS.......', '....SSS.SSS.SSS.SSS.....', '...SS.....SSS.....SS....', '...S...............S....', '...S....................', '..SS....................'],
  next: blue(balloon(GLAD, TRAILS)),
  nextSwings: blue(balloon(GLAD, SWINGS)),
  nextAghast: blue(balloon(AGHAST, TRAILS)),
  nextFlees: blue(balloon(AGHAST, ['', '....S.......', '..SS........', 'SS..........'])),
} satisfies Special['props'])

const BLOWN = { left: BLOWN_LEFT, right: BLOWN_RIGHT }
const STRING: Placed = ['string', 0, 3]

/** A balloon comes by for a hug. Nobody ever did, so it lays its spines down, all but one. The next balloon has seen it. */
export const ENCORE: Special = {
  palette: { R: '#ff5a6e', K: '#58b4ff' },
  props,
  steps: () => [
    { eyes: 'left', over: [['glad', -12, 0]], ms: 120 },
    { eyes: 'left', x: 2, over: [['gladSwings', -8, 1]], ms: 120 },
    { ...both(ALARMED), eyes: 'left', x: 6, over: [['glad', -4, 0]], ms: 120 },
    { ...both(ALARMED), eyes: 'boredLeft', x: 8, over: [['gladSwings', -2, 1]], ms: 240 },
    { left: ALARMED, eyes: 'right', x: 8, over: [['glad', -2, 0]], ms: 120 },
    { ...both(ALARMED), eyes: 'closed', x: 10, lift: -4, over: [['gladSwings', 0, 1]], ms: 160 },
    // That was not nice of it.
    { ...both(ALARMED), eyes: 'left', x: 10, lift: -4, over: [['sorry', -2, 0]], ms: 160 },
    { left: ALARMED, eyes: 'left', x: 8, over: [['sorrySwings', -2, 1]], ms: 160 },
    { eyes: 'closed', x: 8, over: [['sorry', -2, 0]], ms: 120 },
    { left: SMOOTH, eyes: 'left', x: 8, over: [['sorrySwings', -2, 1]], ms: 160 },
    { ...both(SMOOTH), eyes: 'smiling', x: 8, over: [['glad', -2, 0]], ms: 160 },
    { left: REACHING, right: SMOOTH, eyes: 'smiling', x: 8, over: [['gladSwings', -2, 1]], ms: 120 },
    { left: REACHING, right: SMOOTH, eyes: 'closed', x: 8, over: [['glad', 0, 0]], ms: 80 },
    { ...both(SMOOTH), eyes: 'smiling', x: 8, over: [['hugs', 0, 1]], ms: 320 },
    { left: ONE_UP, right: SMOOTH, eyes: 'open', x: 8, over: [['hugs', 0, 1], ['spine', 8, 1]], ms: 120 },
    { left: ONE_UP, right: SMOOTH, eyes: 'left', x: 8, over: [['aghast', -2, 0], ['spine', 6, 0]], ms: 160 },
    { isGone: true, over: [['bang', -2, 0]], ms: 80 },
    { ...BLOWN, eyes: 'closed', x: 6, over: [['shreds', -2, 0]], ms: 80 },
    { ...BLOWN, eyes: 'closed', x: 2, lift: -4, over: [['scraps', -2, 0]], ms: 80 },
    { ...BLOWN, eyes: 'open', over: [['string', 0, -4], ['scraps', -2, 16, 'flip']], ms: 160 },
    { ...BLOWN, eyes: 'closed', over: [STRING], ms: 120 },
    { ...BLOWN, eyes: 'open', over: [STRING], ms: 320 },
    // Nobody saw that, did they?
    { left: BLOWN_LEFT, eyes: 'left', over: [STRING], ms: 160 },
    { eyes: 'right', x: -4, over: [['next', 22, 0]], ms: 120 },
    { ...both(SMOOTH), eyes: 'right', x: -8, over: [['nextSwings', 16, 1]], ms: 160 },
    { left: SMOOTH, right: REACHING, eyes: 'smiling', x: -8, over: [['next', 14, 0]], ms: 200 },
    { left: SMOOTH, right: ONE_UP, eyes: 'smiling', x: -8, over: [['nextAghast', 14, 0]], ms: 240 },
    { left: SMOOTH, right: ONE_UP, eyes: 'right', x: -8, over: [['nextFlees', 18, 0]], ms: 80 },
    { ...both(SMOOTH), eyes: 'right', x: -4, over: [['nextFlees', 24, -2]], ms: 80 },
    { left: ALARMED, eyes: 'boredRight', ms: 200 },
    { eyes: 'closed', lift: -4, ms: 120 },
    { ms: 160 },
  ],
}
