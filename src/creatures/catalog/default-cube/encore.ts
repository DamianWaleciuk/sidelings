import { once } from '../../model/late'
import { solid } from '../../model/scene'
import { DROP, cube, near, rowsOf } from './special'
import type { Grid } from '../../model/creature'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** From its eyes down. It looks to the right, at the cube. */
const BIN_BODY: Grid = ['JJEEJJEEJJ', 'JJEEJJEEJJ', 'JJ  JJ  JJ', 'JJJJJJJJJJ', '.JJ JJ JJ.', '.JJ JJ JJ.', '.JJ JJ JJ.', '.JJJJJJJJ.']

const props = () => ({
  bin: ['...JJJJ...', 'JJJJJJJJJJ', 'JJJJJJJJJJ', '          ', ...BIN_BODY],
  /** Its mouth is full. */
  binShut: ['...JJJJ...', 'JJJJJJJJJJ', 'JJJJJJJJJJ', 'JJJJJJJJJJ', 'JJ  JJ  JJ', 'JJJJJJJJJJ', '.JJ JJ JJ.', '.JJ JJ JJ.', '.JJJJJJJJ.'],
  /** Its lid is a jaw. */
  binOpen: ['.......JJ.', '....JJJJJJ', '..JJJJJJ..', 'JJJJJ.....', 'JJJ.......', '          ', '          ', 'J.J.JJ.J.J', ...BIN_BODY],
  /** Another cube, grey all over. */
  little: solid(['.GGGGGG.', 'GG..GGGG', 'GGGGGG.G', 'G....G.G', 'G.EE.G.G', 'G....GG.', 'GGGGGG..']),
  crumbs: ['.G...G..', 'G..GG..G'],
  ball: ['....SRRS....', '..SSSRRSSS..', '.SSSSRRSSSS.', '.SSSRRRRSSS.', 'SSEERRRREESS', 'SSEERRRREESS', 'SS  RRRR  SS', 'SS  RRRR  SS', '.SSSRRRRSSS.', '.SSSSRRSSSS.', '..SSSRRSSS..', '....SRRS....'],
  bang: ['R....RR....R', '.RR..RR..RR.', '..RR....RR..', '............', 'RRR......RRR', '............', '..RR....RR..', '.RR..RR..RR.', 'R....RR....R'],
  scraps: ['SS......KK..', '.SS..S...KK.', '............', 'K.........SS', '.........SS.'],
  cone: ['.....SSSS.....', '.....SSSS.....', '....SSSSSS....', '....SSSSSS....', '....KKKKKK....', '....KKKKKK....', '...KKKKKKKK...', '...  KKKK  ...', '..SEESSSSEES..', '..SEESSSSEES..', '..S  SSSS  S..', '..S  SSSS  S..', 'SSSSSSSSSSSSSS'],
  coneEaten: ['SS........', 'SSSSKKSSSS', 'SSSSKKSSSS', 'SSSSKKSSSS', 'SSSSKKSSSS', 'SS........'],
  mask: ['....VVVVVV....', '..VVVVVVVVVV..', '..VVVVVVVVVV..', '..VVVVVVVVVV..', 'VVVVEEVVEEVVVV', 'VVVVEEVVEEVVVV', 'VV V  VV  V VV', '.V V  VV  V V.', '..LLLLLLLLLL..', '..LL LLLL LL..', '..LLL    LLL..', '...LLLLLLLL...'],
  heart: ['.NN..NN.', 'NNNNNNNN', '.NNNNNN.', '...NN...'],
  heartSmall: ['NN.NN', 'NNNNN', '..N..'],
  banana: ['......RR', 'R....RRR', 'RR..RRR.', '.RRRRR..'],
  bananaUp: ['RR..', '.RR.', '.RRR', '.RRR', '.RRR', 'RRR.', 'R...'],
  peel: ['...RR...', '.RRRRRR.', 'RR.RR.RR'],
  drop: DROP,
} satisfies Special['props'])
type Prop = keyof ReturnType<typeof props>

type Shape = NonNullable<Parameters<typeof cube>[0]>
/** It makes room for the bin, and is moved by two dots more. */
const aside = (shape: Shape = {}) => rowsOf(cube({ x: 14, wide: 5.5, high: 5, deep: 1.5, tall: 1.5, ...shape }))
const BARE = once(() => aside({ marks: near('open', -1.5, 3) }))
const LOW = once(() => aside({ high: 3.5, wide: 6, marks: near('closed', -1, 3) }))
const TALL = once(() => aside({ high: 6.5, wide: 5, marks: near('open', -2, 3) }))
const BACK = once(() => aside({ yaw: -40 }))
/** Under a costume, with its corners out. */
const DRESSED = once(() => aside({ high: 6 }))
/** It trembles in there. */
const SHIVERS = once(() => aside({ high: 5.5 }))
const CROUCHED = once(() => aside({ high: 3, wide: 6 }))
const HAPPY = once(() => aside({ high: 4.5, marks: near('smiling', -1.5, 3) }))
const CHEWS = once(() => aside({ high: 3.5, wide: 6, marks: near('smiling', -1, 3) }))

const at = (name: Prop, x: number, y: number): Placed => [name, x - 2, y]
const acts = (left: SceneStep['left'], ms: number, ...over: Placed[]): SceneStep => ({ left, eyes: 'none', x: 2, over, ms })
const [BIN, SHUT, OPEN] = [at('bin', 0, 8), at('binShut', 0, 11), at('binOpen', 0, 4)]
const MASK = at('mask', 10, 8)

/** A bin eats cubes, so it dresses up: as a ball, which its corners burst, as a cone, which is too short, and as a monkey. Nobody throws away the monkey. */
export const ENCORE: Special = {
  palette: { J: '#5b8def', S: '#ff5a4d', V: '#a0673a' },
  props,
  steps: () => [
    { eyes: 'left', ms: 120 },
    acts(BARE(), 200, at('little', 0, 13)),
    acts(BARE(), 100, at('little', 0, 13), at('binOpen', 0, -8)),
    acts(TALL(), 120, OPEN, at('little', 2, 4)),
    acts(LOW(), 120, SHUT, at('crumbs', 1, 5)),
    acts(BARE(), 160, BIN),
    acts(TALL(), 120, OPEN, at('drop', 20, 0)),
    // A ball.
    acts(LOW(), 80, OPEN, at('ball', 10, 16)),
    acts(CROUCHED(), 80, BIN, at('ball', 10, 12)),
    acts(DRESSED(), 240, BIN, at('ball', 10, 8)),
    acts(DRESSED(), 100, OPEN, at('ball', 10, 8)),
    acts(TALL(), 80, OPEN, at('bang', 10, 6)),
    acts(BARE(), 120, BIN, at('scraps', 10, 1)),
    // A cone.
    acts(LOW(), 80, OPEN, at('cone', 9, -4)),
    acts(CROUCHED(), 240, BIN, at('cone', 9, 4)),
    acts(CROUCHED(), 100, OPEN, at('cone', 9, 4)),
    acts(BARE(), 120, OPEN, at('coneEaten', 2, 5)),
    acts(LOW(), 120, SHUT),
    acts(BARE(), 120, BIN, at('drop', 12, 2)),
    acts(LOW(), 80, OPEN, at('drop', 20, 4)),
    // Its last idea.
    acts(BACK(), 120, OPEN),
    acts(DRESSED(), 80, BIN, at('mask', 10, 12)),
    acts(DRESSED(), 280, BIN, MASK),
    acts(SHIVERS(), 100, SHUT, MASK, at('heartSmall', 2, 4)),
    acts(DRESSED(), 160, BIN, MASK, at('heart', 2, 0)),
    acts(SHIVERS(), 100, OPEN, MASK, at('banana', 2, 5)),
    acts(DRESSED(), 100, BIN, MASK, at('banana', 8, 0)),
    acts(SHIVERS(), 100, at('bin', -6, 8), MASK, at('banana', 12, 4)),
    // Gone. Or is it?
    acts(LOW(), 120, at('mask', 10, -4), at('bananaUp', 6, 12)),
    acts(CHEWS(), 120, at('mask', 10, -4), at('bananaUp', 8, 13)),
    acts(LOW(), 120, at('mask', 10, -4), at('peel', 2, 17)),
    acts(BARE(), 160, at('bin', -4, 8), at('mask', 10, -4)),
    acts(DRESSED(), 160, at('bin', -4, 8), MASK),
    acts(DRESSED(), 120, at('bin', -8, 8), MASK, at('heartSmall', 0, 4)),
    acts(HAPPY(), 120, at('mask', 10, -4), at('peel', 2, 17)),
    { eyes: 'smiling', ms: 160 },
    { ms: 120 },
  ],
}
