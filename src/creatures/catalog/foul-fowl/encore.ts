import { once } from '../../model/late'
import { halved, lay } from '../../model/scene'
import { boxed, CROUCHING, LOW, pose, props as curses } from './special'
import type { Grid } from '../../model/creature'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** From the side, facing right, 12 dots wide. The eye, the bill, the crest and the wing are laid over it. */
const BODY: Grid = [
  '............', '............', '............', '............',
  '..OOOO......', '.OO.........', '.OO.........', '.OO.........',
  '.OO.KK......', '.OO.KK......', '.OO.....OO..', '.OO.....OO..',
  '.OO.....OO..', 'OO.......O..', 'OO......PP..', 'OO......PP..',
  'OO....PPPP..', '.OO...PPPP..', '..OOOO......', '....NN..NN..',
]
const CRESTS = {
  rest: ['............', '.CC.CC......', '..CCCCCC....', '...CCCCC....'],
  up: ['CC..CC..CC..', '.CC.CC.CC...', '..CCCCCC....', '...CCCCC....'],
  flat: ['............', '............', 'CC..CC......', '.CCCCCCC....'],
} satisfies Record<string, Grid>
/** From the row of the eye. */
const BILLS = {
  shut: ['NN..', 'NNNN', 'NNNN', 'NNNN', '..NN'],
  open: ['NNN.', 'NNNN', 'NNNN', '..NN', '....', '....', 'NNN.', '.NN.'],
  tongue: ['NN..', 'NNNN', 'NNNN', '....', 'RRRR', 'RRRR', '..RR', '..RR'],
} satisfies Record<string, Grid>
const EYES = {
  open: ['EE', 'EE'],
  wide: ['EE', 'EE', 'EE'],
  shut: ['', 'EE'],
} satisfies Record<string, Grid>
const WINGS = {
  rest: { x: 2, y: 12, rows: ['WWWW..', 'WWWWW.', 'WWWWW.', '.WWWW.', '..WWW.', '...W..'] },
  /** At somebody. */
  points: { x: 2, y: 12, rows: ['WWWWWWWWWW', 'WWWWWWWWWW', '.WWWWWWW..', '..WWW.....'] },
  up: { x: 0, y: 4, rows: ['WW..', 'WWW.', 'WWW.', 'WWWW', 'WWWW', '.WWW', '.WWW', '..WW', '..WW', '..WW', '...W'] },
  hip: { x: 2, y: 12, rows: ['WWWW', '..WW', '..WW', 'WWWW'] },
} as const

type Bird = { crest?: keyof typeof CRESTS; bill?: keyof typeof BILLS; eye?: keyof typeof EYES; wing?: keyof typeof WINGS; lean?: 0 | 2 }
const bird = ({ crest = 'rest', bill = 'shut', eye = 'open', wing = 'rest', lean = 0 }: Bird): Grid => {
  const { x, y, rows } = WINGS[wing]
  const head = lay(lay(lay(BODY, CRESTS[crest], 0, 0), EYES[eye], 6, 5), BILLS[bill], 8, 5)
  return lay(head.map((row, at) => (at < 10 ? '.'.repeat(lean) + row.slice(0, 12) : row)).map(row => row.padEnd(14, '.').slice(0, 14)), rows, x, y)
}
/** The one in the mirror, in paler colours. */
const PALE: Readonly<Record<string, string>> = { O: 'L', C: 'J' }
const reflected = (grid: Grid): Grid => grid.map(row => [...row].reverse().map(key => PALE[key] ?? key).join(''))

const EDGE: Grid = ['DDDDDD', '.DDDD.', ...Array<string>(18).fill('..DD..')]
const CRACKS: Grid = [
  '......S.......', '......SS......', '.......S......', '......SS......', '.S....S.....SS', '.SS..SS....SS.', '..SSSS...SSS..', '....SSSSSS....',
  '....SSSS......', '..SSS..SS.....', 'SSS.....SSS...', '........S.SSSS', '.......SS.....', '......SS......', '.....SS.......', '.....S........',
]

const props = once(() => ({
  ...curses(),
  /** All of it, with somebody green in it. */
  mirror: boxed(['..DDDDDDDD..', '.DDDDDDDDDD.', 'DDD......DDD', 'DD........DD', 'DD..JJJJ..DD', 'DD..JJJJ..DD', 'DD........DD', 'DD..LLLL..DD', 'DD.LENNEL.DD', 'DD.LENNEL.DD', 'DD.L.NN.L.DD', 'DD.LLLLLL.DD', 'DD.L....L.DD', 'DD.L....L.DD', 'DD.LLLLLL.DD', 'DD........DD', 'DDDDDDDDDDDD', 'DDDDDDDDDDDD', '..DD....DD..', '..DD....DD..']),
  edge: EDGE,
  glint: ['...S', '..SS', '.SS.', 'SS..'],
  crack: CRACKS.slice(0, 8),
  cracks: CRACKS,
  hit: ['S..S..S.', '.S.S.S..', '..SSS...', 'SSS.SSSS', '..SSS...', '.S.S.S..', 'S..S..S.', '...S....'],
  pieces: ['..LL......JJ..', '.LLLL....JJJJ.', '.LLL......JJ..', '..............', 'WW.....LLL....', 'WWW...LLLLL..L', '.WW.....LLL.LL', '............LL', '...JJ.........', '..JJJJ...WWW..', '....JJ..WWWW..', '..........WW..', 'LLL...LL......', '.LLL.LLLL...JJ', '..L...LL...JJJ', '............J.'],
  // Each piece has one of them in it.
  shard: boxed(['LL......', 'LLLL....', 'LLLLLL..', 'LLLLLLL.', 'LL....LL', 'LLEENNLL', 'LLEENNNL', 'LL....LL']),
  shardTalks: boxed(['LL......', 'LLLL....', 'LLLLLL..', 'LLLLLLL.', 'LLEENNNN', 'LLEE..NN', 'LL....NN', 'LL..NNNN']),
  shardLow: boxed(['....LL..', '.LLLLLL.', 'LLEENNL.', 'LLEENNLL']),
} satisfies Special['props']))

type Prop = keyof ReturnType<typeof props>
/** Counted over the whole frame, with the room on both its sides. */
const at = (name: Prop, x: number, y: number, flip?: 'flip'): Placed => [name, x - 2, y, flip]
/** Nose to nose: the bird, and the other one behind the edge of the mirror. Without a word of its own that one does the same. */
function duel(one: Bird, other: Bird, over: readonly Placed[], ms: number): SceneStep {
  const room = lay(Array<string>(20).fill('.'.repeat(28)), reflected(bird(other)), 14, 0)
  return { ...halved(lay(room, bird(one), 0, 0)), eyes: 'none', over: [at('edge', 12, 4), ...over], ms }
}
const same = (both: Bird, over: readonly Placed[], ms: number) => duel(both, both, over, ms)

/** Mocks whoever is in the mirror, who does all it does, and then one word more. It loses, and breaks the mirror. Now there are four of them. */
export const ENCORE: Special = {
  palette: { L: '#a5e8d8', J: '#ffc0e0' },
  props,
  steps: () => [
    { eyes: 'right', over: [at('mirror', 24, 4)], ms: 120 },
    { ...pose({ crest: 'half', turn: 2, wings: ['half', 'none'] }), x: -6, eyes: 'right', over: [at('mirror', 16, 4)], ms: 160 },
    same({}, [at('glint', 22, 0)], 200),
    same({ crest: 'up', lean: 2 }, [], 120),
    // Whatever it says, it is told the same.
    same({ crest: 'up', bill: 'open', wing: 'points' }, [at('bangSmall', 8, 0), at('bangSmall', 18, 0)], 120),
    same({ crest: 'up' }, [at('bangSmall', 4, 0), at('bangSmall', 22, 0)], 80),
    same({ bill: 'tongue', eye: 'shut', wing: 'up' }, [at('bangSmall', 2, 0), at('bangSmall', 24, 0)], 160),
    same({ crest: 'flat', wing: 'hip' }, [], 100),
    same({ crest: 'up', bill: 'open', wing: 'up' }, [at('hashSmall', 4, 0), at('hashSmall', 18, 0, 'flip')], 120),
    // And that was not from it.
    duel({ crest: 'flat', eye: 'wide' }, { crest: 'up', bill: 'open', wing: 'points' }, [at('hashSmall', 18, 0), at('starSmall', 24, 0)], 240),
    duel({ eye: 'wide' }, { crest: 'rest', eye: 'shut', wing: 'hip' }, [at('starSmall', 24, 0)], 160),
    duel({ crest: 'up', bill: 'open', wing: 'points', lean: 2 }, { crest: 'up', bill: 'open', wing: 'up' }, [at('bangSmall', 8, 0), at('hashSmall', 16, 0), at('starSmall', 24, 0)], 120),
    duel({ crest: 'up', bill: 'open', wing: 'up' }, { crest: 'up', bill: 'open', wing: 'points' }, [at('star', 8, 0), at('hashSmall', 16, 0), at('bangSmall', 24, 0)], 100),
    duel({ crest: 'flat', bill: 'open', eye: 'shut', wing: 'up' }, { crest: 'up', bill: 'open', wing: 'up', lean: 2 }, [at('hash', 6, 0), at('starSmall', 16, 0), at('bangSmall', 22, 0)], 100),
    duel({ crest: 'flat', eye: 'shut' }, { crest: 'up', bill: 'open', wing: 'points' }, [at('hashSpun', 0, 0), at('star', 8, 0), at('hashSmall', 18, 0)], 100),
    duel({ crest: 'flat', eye: 'shut', wing: 'hip' }, { crest: 'up', bill: 'open', wing: 'up' }, [at('starSpun', 2, 0), at('bang', 10, 0), at('starSmall', 18, 0)], 100),
    // It has nothing left to say to that.
    duel({ crest: 'flat', bill: 'open', eye: 'wide' }, { wing: 'hip' }, [], 240),
    duel({ crest: 'flat', eye: 'open' }, { bill: 'tongue', eye: 'shut', wing: 'hip' }, [at('starSmall', 18, 0)], 200),
    duel({ crest: 'up', eye: 'shut', wing: 'up' }, { wing: 'hip', eye: 'wide' }, [], 120),
    duel({ crest: 'up', eye: 'shut', wing: 'up', lean: 2 }, { eye: 'wide', crest: 'flat' }, [at('hit', 12, 8)], 80),
    duel({ crest: 'up', wing: 'up' }, { eye: 'wide', crest: 'flat' }, [at('crack', 14, 6)], 160),
    duel({ crest: 'up', wing: 'hip' }, { eye: 'shut', crest: 'flat' }, [at('cracks', 14, 6)], 120),
    { ...halved(lay(Array<string>(20).fill('.'.repeat(28)), bird({ crest: 'up', bill: 'open', wing: 'up' }), 0, 0)), eyes: 'none', over: [at('pieces', 14, 4)], ms: 80 },
    { ...halved(lay(Array<string>(20).fill('.'.repeat(28)), bird({ crest: 'flat', eye: 'shut' }), 0, 0)), eyes: 'none', over: [at('pieces', 14, 10, 'flip')], ms: 80 },
    // So who has won?
    { ...pose({ beak: 'up', crest: 'backWide', wings: 'half' }), eyes: 'closed', over: [at('shardLow', 0, 20), at('shardLow', 20, 20, 'flip')], ms: 240 },
    { ...pose({ beak: 'wide', crest: 'up', wings: ['down', 'down'] }), eyes: 'left', over: [at('shardTalks', 0, 16), at('shard', 20, 16, 'flip'), at('hashSmall', 0, 8)], ms: 160 },
    { ...pose({ turn: 2, crest: 'half', wings: 'none' }), eyes: 'right', over: [at('shard', 0, 16), at('shardTalks', 20, 16, 'flip'), at('bangSmall', 26, 8)], ms: 160 },
    { ...pose({ crest: 'hangs', wings: 'none' }), eyes: 'open', over: [at('shardTalks', 0, 16), at('shardTalks', 20, 16, 'flip'), at('shardLow', 10, 20), at('starSmall', 0, 0), at('hashSmall', 22, 0), at('bangSmall', 14, 0)], ms: 240 },
    { ...CROUCHING(), lift: LOW, eyes: 'closed', over: [at('shardTalks', 0, 16), at('shardTalks', 20, 16, 'flip'), at('hashSmall', 2, 0), at('starSmall', 22, 4)], ms: 160 },
    // Out with them.
    { ...pose({ beak: 'ajar', crest: 'up', wings: 'out' }), eyes: 'closed', over: [at('shard', -4, 12), at('shard', 24, 12, 'flip')], ms: 80 },
    { ...pose({ beak: 'up', crest: 'back', wings: 'half' }), eyes: 'closed', ms: 160 },
    { ...pose({ crest: 'flat' }), eyes: 'left', over: [at('starSmall', 0, 4)], ms: 160 },
    { ms: 160 },
  ],
}
