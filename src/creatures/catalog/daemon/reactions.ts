import type { Grid } from '../../model/creature'
import { layProps, mirrored } from '../../model/scene'
import type { Placed } from '../../model/scene'
import type { Reactions } from '../../model/reactions'
import { built, HOLDING, pose, SPECIAL, within } from './special'

/** One horn has come off and lies at its feet, an ear hangs and there is a kink in its tail. */
const BEATEN = built([
  ['sits', 0, 13],
  ['headBeaten', 2, 0],
  ['down', 0, 13],
  ['kinked', 10, 13],
  ['hornOff', 20, 16],
])

/** The circle it came by, upright, with a star in it. */
const CIRCLE: Grid = mirrored([
  '.........LLL',
  '.......LLL.O',
  '......LL...O',
  '.....LL....O',
  '....LL....O.',
  '....L.....O.',
  '....LOOOOOOO',
  '....L.OO.O..',
  '....L..OO...',
  '....L...OO..',
  '....L...O.OO',
  '....L...O..O',
  '....LL..OOO.',
  '.....LLOO...',
  '......LL....',
  '.......LLL..',
  '.........LLL',
])
const CANDLE: Grid = ['WWWW', 'W.WW', 'WWWW', 'WWWW', 'WWWW', 'WWWW', 'WWWW', 'WWWW']
const LIT: Grid = ['.F..', '.FF.', 'FFF.', '.F..']

const props = {
  circle: CIRCLE,
  /** On its way down into the floor. */
  low: mirrored(['.......LLLLL', '...LLLL.....', '...LLLL.....', '.......LLLLL']),
  arc: ['....LLL', '..LLL..', '.LL....', 'LL.....', 'L......', 'L......', 'L......', 'LL.....', '.LL....', '..LL...'],
  candle: CANDLE,
  lit: LIT,
  litHigh: ['..F.', '.FF.', '.FFF', '..F.'],
  eyes: ['EE......EE', 'EE......EE'],
  smokeOver: SPECIAL.props.smokeOver!,
  puffOfSmoke: SPECIAL.props.puffOfSmoke!,
  horns: ['H..........H', 'HH........HH', 'HHH......HHH', '.HH......HH.'],
} satisfies Reactions['props']

const candles = (left?: 'lit' | 'litHigh' | 'smokeOver', right: typeof left = left): Placed[] => [
  ['candle', -2, 16],
  ['candle', 22, 16, 'flip'],
  ...(left === undefined ? [] : [[left, -2, left === 'smokeOver' ? 8 : 12] as const]),
  ...(right === undefined ? [] : [[right, 22, right === 'smokeOver' ? 8 : 12, 'flip'] as const]),
]

const called = (ms: number, x: number, more: readonly Placed[] = []) => ({ isGone: true, over: [['grave', x, 0], ...more] as Placed[], ms })

/** Called by its own circle, it leaps out of it and blows out the candles, as they cost money. */
export const REACTIONS: Reactions = {
  palette: { L: '#a97bff' },
  burst: {
    palette: { Y: '#ffe066', O: '#ff8a2b', R: '#ff3d5a', V: '#a97bff', G: '#6fe08a' },
    // A pitchfork and a small flame.
    bits: [['R.R.R', 'R.R.R', 'RRRRR', '..R..', '..R..'], ['.O..', '.OO.', 'OO.O', '.OO.']],
    way: 'fan',
    count: 6,
  },
  hurt: { left: within(BEATEN.left), right: within(BEATEN.right), mouth: 'flat' },
  grave: layProps(Array<string>(20).fill('.'.repeat(24)), props, [['circle', 0, 3], ['candle', 0, 12], ['candle', 20, 12, 'flip'], ['lit', 0, 8], ['lit', 20, 8, 'flip']]),
  props,
  risen: [
    called(240, 0),
    called(80, 0, [['litHigh', 0, 12], ['litHigh', 20, 12, 'flip']]),
    called(80, 2),
    called(80, -2),
    called(120, 0, [['horns', 6, 20]]),
    called(80, 0, [['horns', 6, 16]]),
    // Two eyes in the star, and it is through.
    called(160, 0, [['eyes', 7, 12]]),
    { ...pose({ body: 'flies', arms: 'up', mouth: 'broad', head: 'alert' }), lift: 4, over: [['low', 0, 20], ...candles('litHigh').slice(0, 2)], ms: 160 },
    { ...pose({ body: 'flies', arms: 'out', mouth: 'broad' }), lift: 4, eyes: 'left', over: [['arc', -6, 4], ['arc', 22, 4, 'flip'], ...candles().slice(0, 2)], ms: 120 },
    { ...pose({ body: 'crouches', head: 'meek' }), eyes: 'closed', over: candles('lit'), ms: 80 },
    // One candle, and the other.
    { ...pose({ mouth: 'puff', arms: 'hip' }), eyes: 'left', over: candles('litHigh', 'lit'), ms: 120 },
    { ...pose({ mouth: 'whistle', arms: ['out', 'hip'] }), eyes: 'left', over: candles('smokeOver', 'lit'), ms: 120 },
    { ...pose({ mouth: 'puff', arms: 'hip' }), eyes: 'right', over: candles(undefined, 'litHigh'), ms: 120 },
    { ...pose({ mouth: 'whistle', arms: ['hip', 'out'] }), eyes: 'right', over: candles(undefined, 'smokeOver'), ms: 120 },
    { ...pose({ mouth: 'broad', arms: 'holds', front: HOLDING }), eyes: 'smiling', ms: 200 },
    { ms: 240 },
  ],
}
