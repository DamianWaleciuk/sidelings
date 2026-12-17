import { mirrored } from '../../model/scene'
import type { Special } from '../../model/scene'

const INFERNO = [
  '............F...........',
  '....F.......FF......F...',
  '....FF..F..FFF..F..FF...',
  '.F..FFF.FF.FFFF.FF.FFF..',
  '.FF.FFFFFFFFFFFFFFFFFF..',
  '.FFFFFFGFFFFFGGFFFFFFF.F',
  '.FFFFFGGGFFFGGGGFFGFFFFF',
  'FFFFGGGGGGGGGGGGGGGGFFFF',
  'FFGG    GGGGGGGG    GGFF',
  'FFGG EE GGGGGGGG EE GGFF',
  'FFGG EE GGGGGGGG EE GGFF',
  'FFGG    GGGGGGGG    GGFF',
  'FFGGGGGGGGGGGGGGGGGGGGFF',
  'FFFGGGGGGGGGGGGGGGGGGFFF',
  'FFFGGG            GGGFFF',
  'FFFGGGG          GGGGFFF',
  'FFFFGGGGG      GGGGGFFFF',
  'FFFFGGGGGGGGGGGGGGGGFFFF',
  '.FFFGGGGYYYYYYYYGGGGFFF.',
  '.FFFGGGYYYYYYYYYYGGGFFF.',
  '.FFFGGGYYYYYYYYYYGGGFFF.',
  '..FFFGGYYYYYYYYYYGGFFF..',
  '..FFFFGGYYYYYYYYGGFFFF..',
  '...FFFFGGGGGGGGGGFFFF...',
]

export const PROPS = {
  inferno: INFERNO,
  low: mirrored([
    '.F..........',
    '.FF....F....',
    'FFF.F..FF...',
    'FGFFFF.FFF.F',
    'GGGFFFFFGFFF',
    'GGGGFFGGGGFF',
    'YGGGGGGGGGGG',
    'YYGGYYGGGYYG',
  ]),
  high: mirrored([
    'F...........',
    'FF..........',
    'FF.F........',
    'FFFF........',
    'FGFF........',
    'GGF.........',
    'GGFF........',
    'GGGF........',
    'GGGFF..F....',
    'GGGGF.FF..F.',
    'GGGGFFFFF.FF',
    'GGGGGFFGFFFF',
    'YGGGGGGGGFFG',
    'YYGGGYGGGGGG',
  ]),
  sparks: ['..F.........G...', '......G.........', '.G.........F....', '....F....G.....F'],
  smoke: ['.WW.....', 'WW......', '.WW.....', '...WW...', '..WW....', '.WW.....'],
} satisfies Special['props']

/** The fire it sits in gets the better of it: it is one for a while, and likes it. */
export const SPECIAL: Special = {
  palette: { Y: '#fff0a0' },
  props: PROPS,
  steps: [
    { eyes: 'left', over: [['sparks', 2, 18]], ms: 300 },
    { eyes: 'right', over: [['low', 0, 16]], ms: 180 },
    { eyes: 'closed', over: [['high', 0, 10]], ms: 180 },
    ...[0, 1, 2, 3].flatMap(() => [
      { isGone: true, over: [['inferno', 0, 0]], ms: 150 },
      { isGone: true, over: [['inferno', 0, 0, 'flip']], ms: 150 },
    ] as const),
    { eyes: 'closed', over: [['high', 0, 10]], ms: 150 },
    { eyes: 'closed', over: [['low', 0, 16]], ms: 180 },
    { eyes: 'closed', over: [['sparks', 2, 18], ['smoke', 4, 0], ['smoke', 14, 0, 'flip']], ms: 450 },
    { eyes: 'smiling', over: [['smoke', 8, 0]], ms: 900 },
  ],
}
