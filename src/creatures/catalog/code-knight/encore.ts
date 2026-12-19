import { once } from '../../model/late'
import { CLEAR, halved, lay, mirrored, solid } from '../../model/scene'
import { pose } from './special'
import type { Grid } from '../../model/creature'
import type { Placed, SceneStep, Special } from '../../model/scene'

const boxed = (rows: Grid): Grid => rows.map(row => row.replaceAll('.', CLEAR))
const turned = (row: string) => [...row].reverse().join('')

/** A steed: a head, and a broomstick for the rest of it. */
const HORSE: Grid = ['....HH......', '....HHHH....', 'NN.HHHHHH...', 'NN.HHHHHHH..', 'NNHH..HHHHH.', 'NNHH..HHHHHH', 'NNHHHHHHHHHH', 'NNHHHHHHH.HH', 'NNHHHH.HHHHH', 'NNHHHH.HHHH.', 'NNHHHH......', '..HHHH......']
/** On it, from the side: 28 dots wide, with the lance over the mane. */
const RIDER: Grid = [
  '..PPPPOOOO..................', 'PPPPPPOOOOOO................', 'PPPP..OOOOOOSSSSSSSSSSSS....', 'PP....OOOOOOSSSSSSSSSSSSSSSS',
  '......OO..EE..HH............', '......OO..EE.HHHH...........', '......OOOOOONHHHHHH.........', '......OOOOOONHH.HHHH........',
  '....OOOOOOOONHHHHHHH........', '...OOOOOOOOONHHH.HHH........', '...OOOOOO...NHHH............', '....OOOOOOOONNN.............',
]
/** Its own legs do the galloping. */
const LEGS = {
  apart: ['....OOOOONNNN...', '...OOONNNN.OOO..', 'OOONNNN......OOO', 'NN..............'],
  under: ['....OOOOONNNN...', '....OONNNOO.....', '..NNNNOO.OO.....', 'NN...OO..OO.....'],
  leaps: ['..OOOOOOONNNN...', 'OOOO.NNNNOOOOOO.', 'O.NNNN.......OOO', 'NN..............'],
} satisfies Record<string, Grid>
const rides = (legs: keyof typeof LEGS, over: readonly Placed[], ms: number, behind: readonly Placed[] = [], lift = 0): SceneStep =>
  ({ ...halved([...Array<string>(4).fill('.'.repeat(28)), ...RIDER, ...LEGS[legs].map(row => row.padEnd(28, '.'))]), eyes: 'none', over, ms, behind, lift })

/** All of the knight, as small as it is beside a windmill, and the same on its side with its plume to the left. */
const TINY: Grid = ['..PPPP..', '.PPPPPP.', 'PP.PP.PP', '........', '.OOOOOO.', 'OO.OO.OO', 'OO.OO.OO', '.OOOOOO.', '..OOOO..', 'OOOOOOOO', '..OOOO..', '.OO..OO.']
const ACROSS = once((): Grid => Array.from({ length: 8 }, (_, y) => TINY.map(row => row[y]).join('')))

/** Where its axle is, and how long its sails are. */
const [AXLE_X, AXLE_Y, SAIL] = [13.5, 9.5, 13]
/** Four sails like ladders, turned by so many degrees. */
function sails(degrees: number): Grid {
  const [cos, sin] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)]
  return Array.from({ length: 24 }, (_, row) => Array.from({ length: 28 }, (__, column) => {
    const [x, y] = [column - AXLE_X, row - AXLE_Y]
    const [along, across] = [x * cos + y * sin, y * cos - x * sin]
    // The four are one, a quarter of a turn apart.
    const isSail = [[along, across], [across, -along], [-along, -across], [-across, along]].some(([far = 0, aside = 0]) =>
      far > 1 && far < SAIL && aside > -0.6 && aside < 4 && (aside < 0.7 || (far > 4 && (aside > 2.9 || far % 3 < 1))))
    return isSail ? 'C' : '.'
  }).join(''))
}
const TOWER: Grid = mirrored(['........RR', '......RRRR', '.....RRRRR', '....RRRRRR', '....DDDDDD', '....DDDDDD', '....DDDD..', '....DDDD..', '...DDDDDDD', '...DDDDDDD', '...DDDDDDD', '...DDDDDDD', '..DDDDDDDD', '..DDDDDDD.', '..DDDDDD..', '..DDDDDD..'])
const mill = (degrees: number): Grid => lay(lay(Array<string>(24).fill('.'.repeat(28)), TOWER, 4, 8), sails(degrees), 0, 0)

const props = once(() => ({
  horse: HORSE,
  stick: boxed(Array<string>(12).fill('.NN.')),
  mill0: mill(0),
  mill30: mill(30),
  mill60: mill(60),
  /** On the horizon, and nearer. */
  farMill: ['C..C..C.', '.C.C.C..', '..CRC...', 'CCCRCCCC', '..CRC...', '.CDCDC..', 'C.DCDDC.', '..DDDD..'],
  farMillTurns: ['..C..C..', '..C.C..C', 'CC.RCCC.', '..CRC...', 'CCRRC.CC', 'C.DCDC..', '..DDCD..', '..DDDD..'],
  dust: ['...WW...', '.WW..WW.', 'W..WW..W', '.WW..WW.'],
  puff: ['.WW.', 'W..W', 'W..W', '.WW.'],
  clash: ['S..S..S.', '.S.S.S..', '..SSS...', 'SSS.SSSS', '..SSS...', '.S.S.S..', 'S..S..S.', '...S....'],
  tiny: solid(TINY),
  tinyDown: solid([...TINY].reverse()),
  tinyLeft: solid(ACROSS()),
  tinyRight: solid(ACROSS().map(turned)),
  tinyRides: ['.PPOO.......', 'PP.OEE.HH...', '...OOO.HHHH.', '..OOOOOHHHHH', '..OOOONNHH..', '..OONNN.....', '.NNOO.OO....', 'NN.O...O....'],
  tinyHorse: ['..HH....', '.HHHHH..', 'NHH.HHH.', 'NHHH.HH.', 'NNN.....', '..NN....', '...NN...', '....NN..'],
  glint: ['..S..', '..S..', 'SS.SS', '..S..', '..S..'],
  stars: ['.E........E.', 'EEE......EEE', '.E........E.'],
  starsMore: ['.....EE.....', 'E....EE....E', 'E..........E'],
} satisfies Special['props']))

const MILLS = ['mill0', 'mill30', 'mill60'] as const
const shown = (ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over, ms })
const windmill = (turn: number): Placed => [MILLS[turn % 3]!, -2, 0]
/** Once round, hung on a sail by its lance: its head is outside. */
const ROUND: readonly Placed[] = [['tinyLeft', -2, 4], ['tiny', 0, 0], ['tiny', 8, 0], ['tiny', 18, 0], ['tinyRight', 14, 4], ['tinyDown', 18, 12], ['tinyDown', 8, 12], ['tinyDown', 0, 12]]
const turns = (place: number, turn: number, ...more: Placed[]): SceneStep => shown(80, windmill(turn), ROUND[place]!, ...more)
const STEED: Placed = ['horse', 14, 0]

/** Charges at a windmill on a stick with the head of a horse. The windmill takes it up, round and round, and gives it back. The steed comes later. */
export const ENCORE: Special = {
  palette: { H: '#c98a4b', N: '#8a5a34', C: '#ffe3b0', R: '#f0606e' },
  props,
  steps: () => [
    { ...pose({ plume: 'swept', isTurned: true }), eyes: 'right', ms: 120 },
    { ...pose({ plume: 'tall', arms: ['hip', 'up'] }), eyes: 'right', over: [['horse', 16, 12]], ms: 120 },
    { ...pose({ plume: 'swept', arms: ['hip', 'up'] }), eyes: 'smiling', over: [STEED, ['stick', 18, 12]], ms: 200 },
    { ...pose({ helmet: 'slipping', plume: 'jolted', arms: ['out', 'up'] }), eyes: 'none', over: [STEED, ['stick', 18, 12]], ms: 80 },
    { ...pose({ helmet: 'shut', plume: 'tall', arms: ['hip', 'up'] }), eyes: 'none', over: [STEED, ['stick', 18, 12], ['glint', 4, 10]], ms: 160 },
    // At a gallop.
    rides('apart', [], 120, [['farMill', 18, 12]]),
    rides('leaps', [['dust', -2, 20]], 100, [['farMillTurns', 18, 12]], 4),
    rides('under', [['puff', -2, 20]], 80, [['farMill', 18, 12]]),
    rides('apart', [['dust', -2, 20]], 100, [['farMillTurns', 16, 12]]),
    rides('leaps', [['puff', 0, 20]], 100, [['farMill', 16, 12]], 4),
    rides('under', [['dust', -2, 20]], 80, [['farMillTurns', 16, 12]]),
    // It is larger than it looked.
    shown(160, windmill(0), ['tinyRides', -8, 16]),
    shown(120, windmill(1), ['tinyRides', -4, 16]),
    shown(120, windmill(2), ['tinyRides', -2, 16]),
    shown(80, windmill(0), ['tinyRides', -2, 12]),
    shown(120, windmill(0), ['tinyLeft', -2, 8], ['clash', 8, 8]),
    turns(0, 1, ['tinyHorse', -2, 12]),
    turns(1, 2, ['tinyHorse', -2, 16, 'flip']),
    turns(2, 0),
    turns(3, 1),
    turns(4, 2),
    turns(5, 0),
    turns(6, 1),
    turns(7, 2),
    turns(0, 0),
    turns(2, 1),
    turns(4, 2),
    turns(6, 0),
    turns(1, 2),
    // And off.
    shown(80, windmill(1), ['tinyRight', 18, 0], ['clash', 8, 4]),
    shown(120, windmill(2), ['puff', 22, 0]),
    { ...pose({ helmet: 'shut', plume: 'tall', arms: 'up' }), eyes: 'none', lift: 4, ms: 80 },
    { ...pose({ helmet: 'shut', plume: 'jolted', arms: 'out' }), eyes: 'none', lift: -8, over: [['dust', -2, 20], ['dust', 18, 20, 'flip']], ms: 120 },
    // Its head has not stopped yet.
    { ...pose({ helmet: 'turned', plume: 'bent', arms: 'out' }), eyes: 'none', over: [['stars', 6, 0]], ms: 80 },
    { ...pose({ helmet: 'shut', plume: 'jolted', arms: 'out' }), eyes: 'none', over: [['starsMore', 6, 0]], ms: 80 },
    { ...pose({ helmet: 'turned', plume: 'bent', isTurned: true, arms: 'out' }), eyes: 'none', over: [['stars', 6, 0]], ms: 80 },
    { ...pose({ plume: 'jolted', arms: 'out' }), eyes: 'crossed', over: [['starsMore', 6, 0]], ms: 160 },
    { ...pose({ plume: 'fallen', arms: 'hip' }), eyes: 'open', ms: 160 },
    { ...pose({ plume: 'jolted', arms: 'out' }), eyes: 'closed', over: [['horse', 6, 0]], ms: 120 },
    { ...pose({ plume: 'jolted', arms: 'hip' }), eyes: 'boredRight', over: [['horse', 6, 0]], ms: 240 },
    { ...pose({ plume: 'swept', arms: ['hip', 'up'] }), eyes: 'smiling', over: [STEED, ['stick', 18, 12]], ms: 160 },
    { ...pose({ plume: 'swept' }), eyes: 'smiling', ms: 80 },
    { ms: 160 },
  ],
}
