import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'
import { mirrored } from '../../model/scene'
import type { Placed, SceneStep } from '../../model/scene'
import { pose } from './special'

/** A slice is cut off this side, straight, and the sprout is broken. */
const SLICED: HalfRows = {
  0: '..........',
  1: '..........',
  2: '..GGGG....',
  3: 'GGG..GGGGG',
  4: '.......OOO',
  5: '......CCCO',
  6: '....CCCC..',
  7: '..CCCC....',
  8: '.CCC......',
  9: 'OCC.......',
  10: 'O.........',
  11: 'O.........',
}
/** This one is half peeled, and the peel hangs down. The smile it always has is in both. */
const PEELED: HalfRows = {
  0: '..........',
  1: '....GG....',
  2: '....GGGG..',
  3: '......GGGG',
  4: '......OOOO',
  5: '...CCC....',
  6: '..CC......',
  7: '.CC.......',
  8: 'CC........',
  9: 'CC........',
  10: '.CC.......',
  11: '.CC.......',
  12: '.OOO..M...',
  13: 'OO.O...MMM',
  14: 'O.OO......',
  15: 'O..O......',
  16: 'OO.O......',
  17: '.OOOO.....',
}

/** Where a potato lies: a ridge of earth, with a sprout on it and two that somebody forgot. */
const SHOOT: Grid = mirrored(['..GGGG....', '.GGGGGGG..', '.GG..GGGG.', '..GGG..GGG', '....GGGGGG', '........GG', '.........G', '.........G'])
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

/** Only its leaves look out. Behind the ridge it goes up and back again, as that picture came twice. */
const looking = (lift: number, top: 'leaves' | 'dots1' | 'dots2' | 'dots3', ms: number): SceneStep => ({ ...pose({ top }), eyes: lift < -8 ? 'none' : 'open', lift, over: [['ridge', 0, 16]], ms })
const clods = (name: 'clods1' | 'clods2' | 'clods3', y: number): Placed[] => [[name, -2, y]]

export const REACTIONS: Reactions = {
  palette: { K: '#a0694a' },
  burst: {
    palette: { Y: '#ffe04a', R: '#ff5a4a', G: '#5fd04a', A: '#4aa8ff', V: '#c77bff' },
    // Fries in their box, a sprout, and one crinkled one.
    bits: [['Y.Y.Y', 'Y.Y.Y', 'RRRRR', 'RRRRR', 'RRRRR'], ['GG.GG', 'GGGGG', '..G..', '..G..'], ['YY..', '.YY.', '..YY', '.YY.', 'YY..']],
    way: 'fountain',
  },
  hurt: { left: SLICED, right: PEELED },
  grave: [...SHOOT, ...RIDGE],
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 240 },
    { isGone: true, over: [['shoot', 0, 4], ['ridge', 0, 16]], ms: 80 },
    // Up, back, up, back: it hangs.
    looking(-12, 'leaves', 80),
    looking(-8, 'leaves', 120),
    looking(-12, 'dots1', 120),
    looking(-8, 'dots2', 120),
    looking(-12, 'dots3', 120),
    looking(-8, 'dots1', 120),
    // Then all the rest at once.
    { ...pose({ skin: 'jumps', top: 'perky', arms: ['up', 'up'] }), lift: 4, behind: clods('clods1', 8), over: [['ridgeOpen', 0, 16]], ms: 120 },
    { ...pose({ skin: 'jumps', top: 'leaves', arms: ['half', 'half'] }), lift: 4, eyes: 'smiling', behind: clods('clods2', 16), ms: 120 },
    { ...pose({ skin: 'crouches', top: 'limp', topAt: [0, 2] }), eyes: 'closed', behind: clods('clods3', 20), ms: 120 },
    // It shakes the earth off.
    { ...pose({ skin: 'leansLeft', top: 'blownRight' }), eyes: 'closed', behind: clods('clods1', 8), ms: 80 },
    { ...pose({ skin: 'leansRight', top: 'blownLeft' }), eyes: 'closed', behind: clods('clods1', 12), ms: 80 },
    { ...pose({ skin: 'leansLeft', top: 'blownRight' }), eyes: 'closed', behind: clods('clods3', 20), ms: 80 },
    { ...pose({ skin: 'stands', top: 'perky', arms: ['hip', 'hip'] }), eyes: 'smiling', ms: 240 },
    { ms: 240 },
  ],
}
