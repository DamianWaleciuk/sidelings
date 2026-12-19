import { once } from '../../model/late'
import { layProps } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'
import { BEATS, boxed, CROUCHING, FLAT, LOW, pose } from './special'

/** Plucked on this side: the crest and half of the wing are gone. */
const PLUCKED: HalfRows = {
  0: '............',
  1: '...........C',
  2: '....OO...C..',
  3: '...O..OO...C',
  9: '...O......NN',
  10: '...O.......N',
  11: '...O........',
  13: '...O........',
  14: 'W..O........',
  15: '.W.O........',
  16: '..WO....PPPP',
  17: '.W.O..PPPPPP',
  18: 'W...O.NN.PPP',
  19: '.....NNNN.OO',
}
/** On this one the crest is bent over the eye, the bill is knocked to it and the wing hangs out of its joint. */
const BENT: HalfRows = {
  0: '............',
  1: '..CCCCCC....',
  2: 'CCC...CCCCCC',
  3: 'C..O....CCCC',
  4: 'CC.O......NN',
  9: '...O...NNNNN',
  10: '...O...NNNNN',
  11: '...O..NNNNN.',
  13: '...O........',
  14: '..WO........',
  15: '.WWO........',
  18: 'WWW.O.NN.PPP',
  19: 'WWWW.NNNN.OO',
}

/** Its perch, broken and askew. */
const PERCH: Grid = [
  '....................DDDD',
  '..................DDDDD.',
  '................DDDDD...',
  '..............DDDDD.....',
  '............DDDDD.......',
  '..........DDDDDD........',
  '........DDDDDDDD........',
  '......DDDDD..DDD........',
  '....DDDDD....DDD........',
  '..DDDDD......DDDD.......',
  '.DDDD.........DDD.......',
  '..............DDD.......',
  '..............DDDD......',
  '...............DDD......',
  '...............DDD......',
  '...............DDD......',
  '...............DDDD.....',
  '................DDD.....',
]

const props = once(() => ({
  perch: PERCH,
  perchOver: [...PERCH].reverse(),
  /** Upside down, as it fell. */
  bowl: boxed(['..ZZZZ..', '.ZZZZZZ.', 'ZZZZZZZZ', 'ZZZZZZZZ']),
  bowlOver: boxed(['ZZZZZZZZ', 'ZZZZZZZZ', '.ZZZZZZ.', '..ZZZZ..']),
  /** All the seeds that were in it. */
  heap: ['.......G..G.........G...', '...GG.GGG.GGGG.GGGG.GG..', '.GGGGGGGGGGGGGGGGGGGGGG.', 'GGGGGGGGGGGGGGGGGGGGGGGG'],
  seeds: ['G.........G..........G..', '....G..........G........', '.G.....G..........G...G.'],
  plume: ['.C..', 'CC.C', '.CCC', 'CC..', '.CCC', '.C..', '.C..', '.C..'],
} satisfies Reactions['props']))

/** It throws its perch out, the bowl falls back on its head, and it has something to say about that. */
export const REACTIONS: Reactions = {
  palette: { D: '#b9773f', Z: '#b8c2d0', G: '#d8c27a' },
  burst: {
    palette: { Y: '#fff07a', G: '#63d04a', P: '#ff5db0', B: '#4aa8ff', O: '#ff8a3c' },
    // Its crest, a wing feather and something said very loudly.
    bits: [['P...P', 'P.P.P', 'PPPPP', '.PPP.', '..P..'], ['BB...', 'B.BB.', '.B.BB', '..BBB', '....B'], ['OO', 'OO', 'OO', '..', 'OO']],
    way: 'swirl',
  },
  hurt: { left: PLUCKED, right: BENT, mouth: 'open' },
  grave: () => layProps(Array<string>(20).fill('.'.repeat(24)), props(), [['perch', 0, 0], ['plume', 20, 9], ['bowl', 2, 13], ['heap', 0, 16]]),
  props,
  risen: () => [
    { isGone: true, over: [['grave', 0, 0]], ms: 200 },
    { isGone: true, over: [['grave', 2, 0]], ms: 80 },
    { isGone: true, over: [['grave', -2, 0]], ms: 80 },
    // The perch is thrown up, turning, and the bowl after it.
    { isGone: true, over: [['perch', 0, -4, 'flip'], ['plume', 22, 8], ['bowl', 4, 12], ['heap', 0, 20]], ms: 80 },
    { lift: -16, eyes: 'closed', over: [['perchOver', 2, -8], ['plume', 22, 0], ['bowl', 8, 8], ['heap', 0, 20]], ms: 80 },
    { lift: -12, eyes: 'closed', over: [['perchOver', 6, -14, 'flip'], ['bowl', 8, 0], ['heap', 0, 20]], ms: 80 },
    // Where is the bowl?
    { ...CROUCHING(), lift: FLAT, over: [['heap', 0, 20]], ms: 120 },
    { ...CROUCHING(), lift: -12, eyes: 'closed', over: [['bowl', 8, 12], ['heap', 0, 20]], ms: 100 },
    { lift: FLAT, eyes: 'left', over: [['bowl', 8, 8], ['heap', 0, 20]], ms: 240 },
    { lift: FLAT, eyes: 'right', over: [['bowl', 8, 8], ['heap', 0, 20]], ms: 200 },
    { ...CROUCHING(), lift: -12, eyes: 'closed', over: [['bowl', 8, 12], ['heap', 0, 20]], ms: 80 },
    { ...BEATS()[0], over: [['bowl', 10, 0], ['seeds', 0, 12]], ms: 100 },
    { ...BEATS()[1], over: [['bowlOver', 16, 0], ['seeds', 0, 8, 'flip']], ms: 100 },
    { ...BEATS()[2], over: [['bowlOver', 20, 12], ['seeds', 0, 12]], ms: 100 },
    { ...BEATS()[3], over: [['bowl', 22, 20], ['seeds', 0, 16, 'flip']], ms: 100 },
    { ...CROUCHING(), lift: LOW, over: [['seeds', 0, 20]], ms: 100 },
    { ...pose({ crest: 'up' }), eyes: 'left', ms: 160 },
    { ms: 240 },
  ],
}
