import type { Grid } from '../../model/creature'
import type { Reactions } from '../../model/reactions'
import { mirrored } from '../../model/scene'
import type { Placed, SceneStep } from '../../model/scene'
import { pose, rowsOf } from './special'

/** Where a potato lies: a ridge of earth, with a sprout on it and two that somebody forgot. */
const SHOOT: Grid = mirrored(['..LLLL....', '.LLLLLLL..', '.LL..LLLL.', '..LLL..LLL', '....LLLLLL', '........LL', '.........L', '.........L'])
const RIDGE: Grid = mirrored(['      KKKK', '    KKK   ', '  KKK   KK', '  K   KK  ', ' KK KK   K', ' K OO KK K', 'KKOOOO  KK', 'KKOOOOKKKK'])

const props = {
  shoot: SHOOT,
  ridge: RIDGE,
  ridgeOpen: mirrored(['..........', '..KK......', '.KKKK.....', 'KK  KK....', 'K    KK...', 'K KK  KK..', 'K      KKK', 'KKKKKKKKKK']),
  // Only beside it and under it, so that none is on its face.
  clods1: mirrored(['.KK.........', 'KKK.........', 'KK..........', '............', '..KK........', '..KK........', '............', 'KK..........']),
  clods2: mirrored(['KK..........', 'KK..........', '............', '.KKK........', '.KK...KK....', '......KKK...']),
  clods3: mirrored(['K..KK.......', '............', '.KK...K.....', 'KKK..KKK....']),
} satisfies Reactions['props']

/** Only its sprout looks out. Behind the ridge it goes up and back again, as that picture came twice. */
const looking = (lift: number, top: 'stub' | 'dots1' | 'dots2' | 'dots3', ms: number): SceneStep => ({ ...pose({ top }), eyes: lift < -4 ? 'none' : 'open', lift, over: [['ridge', 0, 16]], ms })
const clods = (name: 'clods1' | 'clods2' | 'clods3', y: number): Placed[] => [[name, -2, y]]

export const REACTIONS: Reactions = {
  palette: { K: '#a0694a', L: '#7ccf5a' },
  burst: {
    palette: { Y: '#ffe04a', R: '#ff5a4a', G: '#5fd04a', A: '#4aa8ff', V: '#c77bff' },
    // Fries in their box, a sprout, and one crinkled one.
    bits: [['Y.Y.Y', 'Y.Y.Y', 'RRRRR', 'RRRRR', 'RRRRR'], ['GG.GG', 'GGGGG', '..G..', '..G..'], ['YY..', '.YY.', '..YY', '.YY.', 'YY..']],
    way: 'fountain',
  },
  // Half peeled, and its upper end is cut off. It smiles as it always does.
  hurt: { left: rowsOf({ skin: 'cut', top: 'limp', over: 'beaten' }) },
  grave: [...SHOOT, ...RIDGE],
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 240 },
    { isGone: true, over: [['shoot', 0, 4], ['ridge', 0, 16]], ms: 80 },
    // Up, back, up, back: it hangs.
    looking(-8, 'stub', 80),
    looking(-4, 'stub', 120),
    looking(-8, 'dots1', 120),
    looking(-4, 'dots2', 120),
    looking(-8, 'dots3', 120),
    looking(-4, 'dots1', 120),
    // Then all the rest at once.
    { ...pose({ skin: 'jumps', top: 'perky', arms: ['up', 'up'] }), lift: 4, behind: clods('clods1', 8), over: [['ridgeOpen', 0, 16]], ms: 120 },
    { ...pose({ skin: 'jumps', top: 'stub', arms: ['half', 'half'] }), lift: 4, eyes: 'smiling', behind: clods('clods2', 16), ms: 120 },
    { ...pose({ skin: 'crouches', top: 'limp' }), eyes: 'closed', behind: clods('clods3', 20), ms: 120 },
    // It shakes the earth off.
    { ...pose({ skin: 'leansLeft', top: 'blownRight' }), eyes: 'closed', behind: clods('clods1', 8), ms: 80 },
    { ...pose({ skin: 'leansRight', top: 'blownLeft' }), eyes: 'closed', behind: clods('clods1', 12), ms: 80 },
    { ...pose({ skin: 'leansLeft', top: 'blownRight' }), eyes: 'closed', behind: clods('clods3', 20), ms: 80 },
    { ...pose({ skin: 'stands', top: 'perky', arms: ['hip', 'hip'] }), eyes: 'smiling', ms: 240 },
    { ms: 240 },
  ],
}
