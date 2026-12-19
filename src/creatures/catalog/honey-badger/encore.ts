import { CLEAR, mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Placed, Special } from '../../model/scene'

/** One ear folded down. */
export const EAR_DOWN: HalfRows = { 0: '......WWWWWWWW', 1: '....WWWWWWWWWW', 2: '.OO.WWWWWWWWWW', 3: 'OOOOWW........', 4: 'O.OOOO........' }
/** A paw up beside its head, with the claws in what is there, and one lower down. */
const GRAB: HalfRows = {
  2: 'C.C.C.WWWWWWWWWW', 3: 'C.C.C.WW........', 4: 'OOOOO.OO........', 5: 'OOOOO.O.........', 6: '.OOOO.O.........', 7: '..OOO.OO......NN', 8: '..OOOOOO.....ONN', 9: '...OOOOOOOOOOO..', 10: '....OOOOOOOOOO..', 11: '.....OOOOOOOOONN',
}
const GRAB_LOW: HalfRows = {
  5: 'C.C.C.O.........', 6: 'C.C.C.O.........', 7: 'OOOOO.OO......NN', 8: 'OOOOOOOO.....ONN', 9: '.OOOOOOOOOOOOO..', 10: '..OOOOOOOOOOOO..', 11: '....OOOOOOOOOONN',
}
/** One foot off the ground. */
const STAMP: HalfRows = { ...GRAB, 12: 'WWWWOO........', 13: '.WOOOOO.......', 14: 'C.COOOO.......', 15: '..............' }
/** A paw that wipes its mouth. */
const WIPE: HalfRows = { 8: 'WW.OOOO...OOOO', 9: 'WW..OOO..OOOOO', 10: 'WWW..OO.OOOOOO', 11: 'WWWW..OOOOOOOO', 12: 'WWWWOOOOOOOOO.', 13: 'WWOOOOOOOO....' }

/** Dark lines between its rings, which hide what is behind. */
const ringed = (half: Grid): Grid => mirrored(half).map(row => row.replaceAll('_', CLEAR))

const props = () => ({
  /** It hangs over its head. */
  hive: ringed(['......JJ', '...HHHHH', '..HHHHHH', '..______', '.HHHHHHH', 'HHHHHHHH', 'HHHHHHHH', '________', 'HHHHH___', 'HHHHH___', '.HHHH___', '..HHHHHH']),
  /** The same one, on its head. */
  helmet: ringed(['.....HHHHH', '...HHHHHHH', '..HHHHHHHH', '..________', '.HHHHHHHHH', 'HHHHHHHHHH', 'HHHHHHHHHH', '__________', 'HHHHHHHHHH', 'HHHHHHHHHH', 'HHHHHHHHHH', '__________', 'HHHHHHHHHH', '.HHHHHHHHH']),
  bee: ['', 'FF..FF.', '.FFFF..', '..FF...', 'ZZ ZZ Z', 'ZZ ZZ ZZ', 'ZZ ZZ Z'],
  beeUp: ['', '', 'FFFFFFF', '..FF...', 'ZZ ZZ Z', 'ZZ ZZ ZZ', 'ZZ ZZ Z'],
  crawler: ['ZZ Z', 'ZZ Z', 'ZZ Z', '....'],
  crawlerWings: ['FFZZ', 'FFZZ', 'FF Z', '....'],
  beard: [
    'HH................HH', 'HHHHHHHH....HHHHHHHH', 'HHHHHHHHHHHHHHHHHHHH', 'HHHHHH        HHHHHH', 'HHHHHHHH    HHHHHHHH', 'HHHHHHHHHHHHHHHHHHHH', '.HHHHHHHHHHHHHHHHHH.', '..HHHHHHHHHHHHHHHH..',
    '..HHHH.HHHHHH.HHHH..', '...HHH.HHHHHH.HHH...', '....H...HHHH...H....', '.........HH.........',
  ],
  beardSwung: [
    'HH................HH', 'HHHHHHHH....HHHHHHHH', 'HHHHHHHHHHHHHHHHHHHH', 'HHHHHH        HHHHHH', 'HHHHHHHH    HHHHHHHH', 'HHHHHHHHHHHHHHHHHHHH', '..HHHHHHHHHHHHHHHHHH', '....HHHHHHHHHHHHHHHH',
    '......HHHH.HHHHHH.HH', '........HH.HHHHHH.HH', '.........H..HHHH...H', '.............HH.....',
  ],
  /** Somebody has moved in. */
  door: Array<string>(5).fill(CLEAR.repeat(8)),
  stubble: ['HH................HH', 'HHHHHHHH....HHHHHHHH', 'HHHHHH........HHHHHH', '.HHHH..........HHHH.', '.HHHHHHH....HHHHHHH.', '...HHHHHHHHHHHHHH...', '......HHHHHHHH......'],
  crumbs: ['HH................HH', 'HHHH............HHHH', '.HH..............HH.', '....................', '.......HHH..........', '........H...........'],
  shards: ['HHH.......HH......HHH', 'HHHH.....HHHH....HHHH', '.HH.......HH......HH.'],
} satisfies Special['props'])

/** They sit on it, two rows of them never quite below each other: on every `sparse`th place. */
const covered = (beat: number, sparse: number): Placed[] => [0, 4, 8, 12, 16].flatMap(y => [0, 1, 2, 3, 4, 5, 6].map(at => [at * 4 + (y % 8) / 2 - 2, y] as const))
  .filter(([x, y], at) => (y >= 8 || (x >= 4 && x < 22)) && (y < 16 || x < 6 || x > 18) && (at * 7 + beat) % sparse === 0)
  .map(([x, y], at): Placed => ((at + beat) % 3 ? ['crawler', x, y] : ['crawlerWings', x, y, 'flip']))
const HELMET: Placed = ['helmet', 4, 0]

/** Puts its head into a beehive. The bees do what they can. It comes out with a beard. */
export const ENCORE: Special = {
  palette: { Z: '#ffe23d' },
  props,
  steps: () => [
    { eyes: 'left', lift: -4, over: [['bee', 0, 0]], ms: 120 },
    { left: EAR_DOWN, eyes: 'right', lift: -4, over: [['beeUp', 18, 0]], ms: 120 },
    { eyes: 'boredLeft', lift: -8, over: [['hive', 6, 0], ['bee', -2, 0]], ms: 200 },
    { left: EAR_DOWN, right: EAR_DOWN, eyes: 'smiling', lift: -8, over: [['hive', 6, 0], ['beeUp', 22, 2]], ms: 200 },
    { left: GRAB, right: GRAB, over: [['helmet', 4, -8]], ms: 100 },
    { left: GRAB_LOW, right: GRAB_LOW, eyes: 'none', over: [HELMET], ms: 200 },
    // It has lunch in there.
    { left: STAMP, right: GRAB_LOW, eyes: 'none', x: -2, over: [['helmet', 2, 0], ['crawler', 24, 4]], ms: 100 },
    { left: GRAB_LOW, right: STAMP, eyes: 'none', x: 2, over: [['helmet', 6, 0], ['crawler', 0, 0], ['crawlerWings', 12, 8]], ms: 100 },
    { left: STAMP, right: GRAB_LOW, eyes: 'none', x: -2, over: [['helmet', 2, 0], ['crawler', 24, 0], ['crawlerWings', 4, 4], ['crawler', 16, 12]], ms: 100 },
    { left: GRAB_LOW, right: GRAB, eyes: 'none', over: [HELMET, ...covered(0, 5)], ms: 120 },
    { left: GRAB, right: GRAB_LOW, eyes: 'none', over: [HELMET, ...covered(1, 3)], ms: 120 },
    { left: GRAB_LOW, right: GRAB_LOW, eyes: 'none', over: [HELMET, ...covered(0, 2)], ms: 120 },
    { left: GRAB_LOW, right: GRAB_LOW, eyes: 'none', over: [HELMET, ...covered(0, 1)], ms: 240 },
    { left: GRAB_LOW, right: GRAB_LOW, eyes: 'none', over: [HELMET, ...covered(1, 1)], ms: 240 },
    // It has finished.
    { left: GRAB, right: GRAB, eyes: 'none', lift: 4, over: [['helmet', 4, -4], ...covered(0, 3)], ms: 100 },
    { left: GRAB, right: GRAB, eyes: 'closed', lift: 4, over: [['beard', 4, 8], ['shards', 4, 0], ['crawler', 0, 16], ['crawlerWings', 24, 16]], ms: 100 },
    { left: EAR_DOWN, right: EAR_DOWN, eyes: 'boredLeft', lift: 4, over: [['beard', 4, 8]], ms: 320 },
    { right: EAR_DOWN, eyes: 'left', lift: 4, over: [['beardSwung', 4, 8]], ms: 120 },
    { left: EAR_DOWN, eyes: 'right', lift: 4, over: [['beardSwung', 4, 8, 'flip']], ms: 120 },
    { eyes: 'closed', lift: 4, over: [['beard', 4, 8]], ms: 200 },
    // There is a vacancy.
    { eyes: 'left', lift: 4, over: [['beard', 4, 8], ['door', 10, 15], ['crawlerWings', 2, 16]], ms: 160 },
    { eyes: 'open', lift: 4, over: [['beard', 4, 8], ['door', 10, 15], ['crawlerWings', 12, 16]], ms: 200 },
    { left: EAR_DOWN, eyes: 'boredRight', lift: 4, over: [['beard', 4, 8], ['door', 10, 15], ['crawlerWings', 12, 16, 'flip']], ms: 240 },
    { eyes: 'closed', mouth: 'open', lift: 4, over: [['stubble', 4, 8]], ms: 120 },
    { left: WIPE, eyes: 'closed', lift: 4, ms: 120 },
    { right: WIPE, eyes: 'smiling', lift: 4, over: [['crumbs', 4, 8]], ms: 120 },
    { eyes: 'smiling', mouth: 'flat', ms: 160 },
    // One was still in there.
    { eyes: 'closed', mouth: 'open', over: [['crawlerWings', 12, 12]], ms: 160 },
    { left: EAR_DOWN, eyes: 'boredRight', lift: -4, over: [['beeUp', 18, 0]], ms: 160 },
    { ms: 120 },
  ],
}
