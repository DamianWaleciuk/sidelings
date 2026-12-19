import { CLEAR, lay } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

const EAR_DOWN: HalfRows = { 0: '............', 1: '............', 2: 'OOO.........', 3: 'OOOOOOOOOOOO' }
const EAR_OUT: HalfRows = { 0: '............', 1: 'OOO.........', 2: '.OOOO.......', 3: '..OO...OOOOO' }

/** A paw beside its cheek, on its way down. */
const PAW_UP: HalfRows = {
  10: 'OOWW......WWNN', 11: 'OOOWWW....WW..', 12: 'OOOWWWW.WWWW.M', 13: 'OO..WWW.WWWWM.', 14: 'OO.WWWWWWWWW..', 15: '.OOO..........',
  16: '..OOOOORRRRRRR', 17: '.........RRRRR', 18: '...........RRR', 19: '.............R',
}
/** A paw in the hole. */
const PAW_DOWN: HalfRows = { 15: '..OOO.......', 16: '..OOOORRRRRR', 17: '...OOO.RRRRR', 18: '...OOOO..RRR', 19: '...OOOO....R' }

/** The curled tail beside the body, and swung out. */
const TAIL_IN: HalfRows = { 12: '.OOO..WWWW.M', 13: 'OOOOO.WWWWM.', 14: 'OO.OO.WWWW..', 15: 'OO..O.......', 16: 'OO...ORRRRRR', 17: 'OOO..O.RRRRR', 18: '.OOOO....RRR' }
const TAIL_OUT: HalfRows = { 12: '......WWWW.M', 13: 'OOOO..WWWWM.', 14: 'OOOOO.WWWW..', 15: 'O..OO.......', 16: 'O.OOOORRRRRR', 17: '...OOO.RRRRR', 18: '..OOO....RRR' }

/** Clear round it, so that it reads over the white of the muzzle. */
const framed = (rows: Grid): Grid => rows.map(row => ` ${row.replaceAll('.', CLEAR)} `)

const SKULL: Grid = [
  '...XXXXXXX....', '..XXXXXXXXXX..', '.XXXX..XXXXXX.', 'XXXXX..XXXXXX.', 'XXXXXXXXXXXXXX', 'XXXXXXXXX.XXXX', 'X.X.X.X...XXX.', '..........XXX.',
  '.X.X.X...XXX..', 'XXXXXXXXXXX...', '.XXXXXXXX.....',
]
/** From its neck to its tail, standing on two legs. */
const FRAME: Grid = [
  '............................', '............................', '............................', '............................', '............................', '............................',
  '............XX..............', '.............XXX............', '..............XXX...........', '...............XXXXXXX......', '..............X.X.X.XXXXX...', '............X.X.X.X.X.XXXXX.', '............X.X.X.X.XXX..XXX', '..........XXX.X.X.X.XXX....X', '..........X...X.X...XXX....X', '..................XXXX......',
  '.................XXX.XX.....', '................XXX...XX....', '................XX.....XX...', '.................XX....XX...', '..................XX..XX....', '.................XX...XX....', '...............XXXX.XXXX....', '..............XXXXX.XXXX....',
]

const props = () => ({
  small: framed(['.XX......XX.', 'XXXXXXXXXXXX', 'XXXXXXXXXXXX', '.XX......XX.']),
  smallUp: ['XX.XX', 'XXXXX', '.XXX.', '.XXX.', '.XXX.', '.XXX.', 'XXXXX', 'XX.XX'],
  large: framed(['XXX............XXX', 'XXXXXXXXXXXXXXXXXX', 'XXXXXXXXXXXXXXXXXX', 'XXX............XXX']),
  largeUp: ['XXX.XXX.', 'XXXXXXX.', '.XXXXX..', ...Array<string>(9).fill('..XXX...'), '.XXXXX..', 'XXXXXXX.', 'XXX.XXX.'],
  huge: ['.XXXX..................XXXX.', 'XXXXXXXXXXXXXXXXXXXXXXXXXXXX', 'XXXXXXXXXXXXXXXXXXXXXXXXXXXX', '.XXXX..................XXXX.', '.XX......................XX.'],
  /** The end of something that is stuck in the ground. */
  stuck: ['..XX.XX.', '.XXXXXXX', '.XXXXXX.', '...XXX..', '..XXX...', '..XXX...', '..XXX...', '..XXX...'],
  clods: ['.JJ......J..', 'JJJ...JJ....', '.J....JJJ..J', '...J...J....'],
  clodsHigh: ['J.....JJ....', '....J.JJ..J.', 'JJ..........', 'JJ...J....J.'],
  tail: ['.OOOO.', 'OOWWOO', 'OWWOOO', 'OO.OO.', '..OOO.', '.OOO..'],
  dish: ['.JJ......................JJ.', 'JJJJJ..................JJJJJ', 'JJJJJJJ..............JJJJJJJ', 'JJJJJJJJJ..........JJJJJJJJJ'],
  heaps: ['.JJ......................JJ.', 'JJJJ....................JJJJ', 'JJJJ....................JJJJ', 'JJJJJ..................JJJJJ', 'JJJJJJ................JJJJJJ', 'JJJJJJJ..............JJJJJJJ', 'JJJJJJJJ............JJJJJJJJ', 'JJJJJJJJJ..........JJJJJJJJJ'],
  ground: ['JJJJJJJJJJJJJJJJJJJJJJJJJJJJ', 'JJJJJJJJJJJJJJJJJJJJJJJJJJJJ', 'JJJJJJJJJJJJJJJJJJJJJJJJJJJJ', 'JJJJJJJJJJJJJJJJJJJJJJJJJJJJ'],
  cracked: ['JJJJJJJJ.JJJJJ..JJJJ.JJJJJJJ', 'JJJJ.JJJJ.JJJ.JJJJJ.JJJ.JJJJ', 'JJJJJ.JJJ.JJ.JJ.JJ.JJJ.JJJJJ', 'JJJJJJJJJJJJJJJJJJJJJJJJJJJJ'],
  // Seen from further away.
  dinosaur: lay(FRAME, SKULL, 0, 0),
  pup: ['.OO....OO.', '.OOOOOOOO.', 'OOOOOOOOOO', 'OOOOOOOOOO', 'W.EE..EE.W', 'W.EE..EE.W', 'WWWWNNWWWW', '.WWWNNWWW.', '.RRRRRRRR.', '..OOOOOO..', '..OO..OO..', '..OO..OO..'],
  pupPulls: ['', '.OO....OO.', 'OOOOOOOOOO', 'OOOOOOOOOO', 'W.........', 'W..EE..EEE', 'WWWWWWNNWW', '.WWWWWNNWW', '.RRRRRRRR.', '.OOOOOO...', 'OO..OO....', 'OO..OO....'],
  wagLeft: ['OO..', 'OOO.', '.OO.', '..OO'],
  wagRight: ['..OO', '.OOO', '.OO.', 'OO..'],
  toe: ['XX...XX', 'XXXXXXX', 'XX...XX'],
  falling: [
    '.....XX.........XXXX........', '..XXXXXX.......XX....XX.....', '..XX.............X...XXX....', '..........XX........XXX...X.', '.XX......XXX..XX......X..XX.', 'XXX.....XX....XXX.......XX..', '.X...XX........XX..XX.......', '.....XXXX.X.......XXX...XX..',
    '..X....XX.XX.XX...X....XXX..', '.XXX......X...XX......XX....',
  ],
  skull: SKULL,
  remains: ['......XX..........XX........', '..XX..XXX...XX...XXX...XX...', '.XXXX...XX.XXXX.XX...XXXX...', '..XXXXX..XXX..XXXX.XXXX..XX.', 'XX..XXXXXXXX.XXXXXXXX..XXXXX', 'XXXXXX.XXXXXXXX..XXXXXXXX.XX', '.XXXXXXXX.XXXXXXXXX.XXXXXXX.', 'XXXXXXXXXXXXXXXXXXXXXXXXXXXX'],
  /** On its head for a hat, with the teeth over its brow. */
  hat: ['.....XXXXXXXXX......', '...XXXXXXXXXXXXX....', '..XXXX...XXXXXXXXX..', '.XXXXX...XXXXXXXXXX.', 'XXXXXXXXXXXXXXXXXXXX', 'XXXXXXXXXXXXXXXXXXXX', 'XX.XX.XX.XX.XX.XX.XX', 'X..X..X..X..X..X..X.'],
} satisfies Special['props'])

/** One paw up and the other one in the hole, its ears flying. */
const digs = (paw: 'left' | 'right', over: readonly Placed[]): SceneStep => {
  const [up, down] = [{ ...EAR_DOWN, ...PAW_UP }, { ...EAR_OUT, ...PAW_DOWN }]
  return { ...(paw === 'left' ? { left: up, right: down, x: 2 } : { left: down, right: up, x: -2 }), eyes: 'closed', over, ms: 80 }
}
/** Only its ears and its tail are out of the hole. */
const deep = (wag: number, over: readonly Placed[], ears: HalfRows = {}): SceneStep => ({ left: ears, right: ears, eyes: 'none', lift: -8, behind: [['tail', 10 + wag, 9]], over, ms: 120 })
const DISH: Placed = ['dish', -2, 20]
const HEAPS: Placed = ['heaps', -2, 16]
const GROUND: Placed = ['ground', -2, 20]

/** Digs for a bone, and the next one is larger, and the next one. The last one has a dinosaur on it. */
export const ENCORE: Special = {
  // The bones and the soil have the colours they have when it comes back from its grave.
  props,
  steps: () => [
    { left: EAR_OUT, eyes: 'left', ms: 160 },
    { left: EAR_DOWN, right: EAR_DOWN, eyes: 'closed', lift: -4, ms: 120 },
    { right: TAIL_OUT, lift: 4, ms: 120 },
    digs('left', [['clods', 16, 4]]),
    digs('right', [['clods', -2, 4], DISH]),
    digs('left', [['clodsHigh', 16, 0], DISH]),
    deep(0, [DISH, GROUND]),
    { right: TAIL_IN, eyes: 'smiling', over: [['small', 5, 16], DISH], ms: 160 },
    { right: TAIL_OUT, eyes: 'smiling', over: [['small', 5, 16], DISH], ms: 120 },
    digs('right', [['smallUp', 20, 0], ['clods', -2, 4], DISH]),
    digs('left', [['clodsHigh', 16, 0], HEAPS]),
    deep(2, [HEAPS, GROUND], EAR_OUT),
    { left: EAR_DOWN, right: { ...EAR_DOWN, ...TAIL_IN }, eyes: 'open', over: [['large', 2, 16], HEAPS], ms: 160 },
    { left: EAR_OUT, right: { ...EAR_OUT, ...TAIL_OUT }, eyes: 'smiling', over: [['large', 2, 16], HEAPS], ms: 120 },
    digs('right', [['largeUp', 18, -4], ['clods', -2, 4], HEAPS]),
    digs('left', [['clodsHigh', 16, 0], ['clods', -2, 4, 'flip'], HEAPS]),
    digs('right', [['clodsHigh', -2, 0], HEAPS]),
    deep(-2, [HEAPS, GROUND], EAR_DOWN),
    // As wide as the hole, and heavier than the dog.
    { left: EAR_DOWN, right: EAR_DOWN, eyes: 'open', lift: 4, over: [HEAPS, ['huge', -2, 12]], ms: 120 },
    { left: EAR_OUT, right: EAR_DOWN, eyes: 'left', x: -2, over: [HEAPS, ['huge', -2, 16]], ms: 120 },
    { left: EAR_DOWN, right: EAR_OUT, eyes: 'right', x: 2, over: [HEAPS, ['huge', -2, 15]], ms: 120 },
    digs('left', [['huge', -2, -2], HEAPS]),
    digs('right', [['clodsHigh', -2, 0], ['clods', 16, 4], HEAPS]),
    // This one will not come out.
    { left: EAR_DOWN, right: EAR_DOWN, eyes: 'closed', x: 4, over: [['stuck', -2, 14], GROUND], ms: 120 },
    { left: EAR_OUT, right: EAR_DOWN, eyes: 'closed', x: 6, lift: 4, over: [['stuck', -2, 12], ['cracked', -2, 20]], ms: 100 },
    { eyes: 'left', x: 6, over: [['stuck', -2, 12], ['cracked', -2, 20]], ms: 160 },
    { isGone: true, over: [['dinosaur', -2, 14], ['clodsHigh', 0, 4], ['cracked', -2, 20]], ms: 80 },
    { isGone: true, over: [['dinosaur', -2, 6], ['clods', 14, 2], ['cracked', -2, 20]], ms: 80 },
    { isGone: true, over: [['dinosaur', -2, 0], ['wagRight', 8, 18], ['pup', -2, 12]], ms: 280 },
    { isGone: true, over: [['dinosaur', -2, 0], ['wagLeft', 8, 18], ['pup', -2, 12]], ms: 120 },
    { isGone: true, over: [['dinosaur', -2, 0], ['wagRight', 8, 18], ['pup', -2, 12]], ms: 120 },
    // One small one, for later.
    { isGone: true, over: [['dinosaur', -2, 0], ['pupPulls', 2, 12]], ms: 160 },
    { isGone: true, over: [['dinosaur', 0, 0], ['pupPulls', -2, 12], ['toe', 7, 18]], ms: 160 },
    { isGone: true, over: [['falling', -2, 2], ['skull', 0, 2], ['remains', -2, 20]], ms: 80 },
    { isGone: true, over: [['falling', -2, 8, 'flip'], ['skull', 4, 6], ['remains', -2, 18]], ms: 80 },
    { eyes: 'none', lift: -12, behind: [['skull', 5, 5]], over: [['remains', -2, 16]], ms: 160 },
    { right: TAIL_IN, over: [['hat', 2, 0], ['small', 5, 16]], ms: 240 },
    { right: TAIL_OUT, eyes: 'smiling', over: [['hat', 2, 0], ['small', 5, 16]], ms: 120 },
    { right: TAIL_IN, eyes: 'smiling', over: [['hat', 2, 0], ['small', 5, 16]], ms: 120 },
    { right: TAIL_OUT, eyes: 'smiling', over: [['small', 5, 16]], ms: 120 },
    { eyes: 'smiling', ms: 80 },
    { ms: 120 },
  ],
}
