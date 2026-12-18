import { layProps } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'
import { ABUSE } from './special'

/** Plucked on this side: the crest and half of the wing are gone. */
const PLUCKED: HalfRows = {
  0: '............',
  1: '...........C',
  2: '....OO...C..',
  3: '...O..OO...C',
  9: '...O.....NNN',
  10: '...O.....NNN',
  11: '...O......NN',
  13: '...O........',
  14: 'W..O........',
  15: '.W.O........',
  16: '..WO....PPPP',
  17: '.W.O..PPPPPP',
  18: 'W...O.NN.PPP',
  19: '.....NNNN.OO',
}
/** On this one the crest is bent over the eye and the wing hangs out of its joint. */
const BENT: HalfRows = {
  0: '............',
  1: '..CCCCCC....',
  2: 'CCC...CCCCCC',
  3: 'C..O....CCCC',
  4: 'CC.O......NN',
  9: '...O.....NNN',
  10: '...O.....NNN',
  11: '...O......NN',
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

const props = {
  perch: PERCH,
  /** Upside down, as it fell. */
  bowl: ['..ZZZZ..', '.ZZZZZZ.', 'ZZZZZZZZ', 'ZZZZZZZZ'],
  /** All the seeds that were in it. */
  heap: ['.......G..G.........G...', '...GG.GGG.GGGG.GGGG.GG..', '.GGGGGGGGGGGGGGGGGGGGGG.', 'GGGGGGGGGGGGGGGGGGGGGGGG'],
  seeds: ['G.........G..........G..', '....G..........G........', '.G.....G..........G...G.'],
  plume: ['.C..', 'CC.C', '.CCC', 'CC..', '.CCC', '.C..', '.C..', '.C..'],
} satisfies Reactions['props']

/** It comes up with the bowl on its head, and has something to say about that. */
export const REACTIONS: Reactions = {
  palette: { D: '#b9773f', Z: '#b8c2d0', G: '#d8c27a' },
  burst: {
    palette: { Y: '#fff07a', G: '#63d04a', P: '#ff5db0', B: '#4aa8ff', O: '#ff8a3c' },
    // Its crest, a wing feather and something said very loudly.
    bits: [['P...P', 'P.P.P', 'PPPPP', '.PPP.', '..P..'], ['BB...', 'B.BB.', '.B.BB', '..BBB', '....B'], ['OO', 'OO', 'OO', '..', 'OO']],
    way: 'swirl',
  },
  hurt: { left: PLUCKED, right: BENT, mouth: 'open' },
  grave: layProps(Array<string>(20).fill('.'.repeat(24)), props, [['perch', 0, 0], ['plume', 20, 9], ['bowl', 2, 13], ['heap', 0, 16]]),
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 320 },
    { isGone: true, over: [['perch', 0, 0], ['plume', 20, 13], ['bowl', 4, 13], ['heap', 0, 20]], ms: 120 },
    { isGone: true, over: [['perch', 2, -10], ['bowl', 8, 12], ['heap', 0, 20]], ms: 120 },
    { lift: -8, eyes: 'left', over: [['bowl', 8, 9], ['heap', 0, 20]], ms: 320 },
    { lift: -8, eyes: 'right', over: [['bowl', 8, 9], ['heap', 0, 20]], ms: 280 },
    { ...ABUSE, lift: 4, over: [['bowl', 0, 0], ['seeds', 0, 13]], ms: 240 },
    { ...ABUSE, over: [['seeds', 0, 20]], ms: 320 },
    { ms: 280 },
  ],
}
