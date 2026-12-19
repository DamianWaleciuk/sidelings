import { props as ruins } from './reactions'
import { pose } from './special'
import type { Grid } from '../../model/creature'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** Of sand, with a gate. What is blank hides the crab behind it. */
const STRAIGHT: Grid = [
  'DD.DD.DD..DD.DD.DD..DD.DD.DD..',
  'DDDDDDDD..DDDDDDDD..DDDDDDDD..',
  'DDDDDDDD..DDDDDDDD..DDDDDDDD..',
  ' DDDDDD ..DDDDDDDD.. DDDDDD   ',
  ' DD  DD   DDD  DDD   DD  DD   ',
  ' DD  DD   DDD  DDD   DD  DD   ',
  ' DDDDDDDD DDDDDDDD DDDDDDDD   ',
  ' DDDDDDDDDDDDDDDDDDDDDDDDDD   ',
  ' DDDDDDDDDDDD  DDDDDDDDDDDD   ',
  ' DDDDDDDDDDD    DDDDDDDDDDD   ',
  'DDDDDDDDDDDD    DDDDDDDDDDDD  ',
  'DDDDDDDDDDDD    DDDDDDDDDDDD  ',
]
/** The same, with a tower that has sagged to the side. */
const LEANING: Grid = [
  'DD.DD.DD..DD.DD.DD.....DD.....',
  'DDDDDDDD..DDDDDDDD.....DDD.DD.',
  'DDDDDDDD..DDDDDDDD....DDDDDDDD',
  ' DDDDDD ..DDDDDDDD....DDDDDDDD',
  ' DD  DD   DDD  DDD    DDDDDDD ',
  ' DD  DD   DDD  DDD   DDD  DD  ',
  ' DDDDDDDD DDDDDDDD   DD  DDD  ',
  ' DDDDDDDDDDDDDDDDDDDDDDDDDD   ',
  ' DDDDDDDDDDDD  DDDDDDDDDDD    ',
  ' DDDDDDDDDDD    DDDDDDDDDD    ',
  'DDDDDDDDDDDD    DDDDDDDDDDD   ',
  'DDDDDDDDDDDD    DDDDDDDDDDDD  ',
]
/** The castle while its towers are only up to that column. */
const upTo = (column: number): Grid => STRAIGHT.map((row, at) => (at < 6 ? row.slice(0, column) : row))

/** It rolls in from the right, with its crest bent over. */
const WAVE: Grid = [
  '........XXXXXXXX', '.....XXXXXXXAAXXXXXX', '...XXXXAAAAAAAAAAXXXXXX', '..XXX.XXAAAAAAAAAAAAAXXX', '.XXX....XAAAAAAAAAAAAAAA', '.XX......XAAAAAAAAAAAAAA', 'XX.......XAAAAAAAAAAAAAA', 'X........XAAAAAAAAAAAAAA',
  '.........XAAAAAAAAAAAAAA', '.........XAAAAAAAAAAAAAA', '........XXAAAAAAAAAAAAAA', '........XAAAAAAAAAAAAAAA', '.......XXAAAAAAAAAAAAAAA', '......XXAAAAAAAAAAAAAAAA', '....XXXAAAAAAAAAAAAAAAAA', '..XXXXAAAAAAAAAAAAAAAAAA',
  'XXXXAAAAAAAAAAAAAAAAAAAA', 'XXAAAAAAAAAAAAAAAAAAAAAA', 'XXAAAAAAAAAAAAAAAAAAAAAA', 'XXAAAAAAAAAAAAAAAAAAAAAA',
]

const props = () => ({
  ...ruins,
  wall: upTo(0),
  oneTower: upTo(9),
  twoTowers: upTo(19),
  straight: STRAIGHT,
  leaning: LEANING,
  wave: WAVE.map((row, at) => (at < 4 ? row : row.padEnd(34, 'A'))),
  /** The sea, down to the ground wherever its top is. */
  sea: ['..XXXX......XXXXX.......XXXX....', 'XXXXXXXX..XXXXXXXXX...XXXXXXXX..', 'AAAXXXXXXXXAAAXXXXXXXXXAAAXXXXXX', ...Array<string>(21).fill('A'.repeat(32))],
  /** Dropped on the sand. */
  flagLies: ['        FFFF', 'SSSSSSSSFFFF', 'SSSSSSSSFFFF', '        FFFF'],
  pole: Array<string>(8).fill('SS'),
  bubble: [' XX ', 'X  X', 'X  X', ' XX '],
  puddles: ['................................', '...AAAAAA...........AAAAAAAA....', '.AAAAAAAAAAA......AAAAAAAAAAAA..', '...AAAAAAAAA.........AAAAAA.....'],
} satisfies Special['props'])

const crab = (parts: Parameters<typeof pose>[0], ms: number, ...over: Placed[]): SceneStep => ({ ...pose({ look: 'inward', ...parts }), eyes: 'none', over, ms })
const FINISHED: readonly Placed[] = [['pole', 14, 4], ['flag', 14, 0], ['leaning', 0, 12]]
const GRAINS: readonly Placed[] = [['grains', -2, 4], ['grains', 26, 4, 'flip']]

/** Builds a castle of sand, and a tower sags. The sea takes all of it. It builds the very same one again, and bends the tower by claw. */
export const ENCORE: Special = {
  palette: { A: '#3f8fe0', X: '#e4f6ff' },
  props,
  steps: () => [
    crab({ claws: ['halfOpen', 'open'], body: 'steps' }, 140, ['low', 2, 20]),
    crab({ claws: 'reachShut', look: 'shut' }, 100, ['heap', 2, 16]),
    crab({ claws: ['halfShut', 'wide'], look: 'left' }, 100, ['wall', 0, 12]),
    crab({ claws: ['overShut', 'halfOpen'], look: 'left' }, 100, ['oneTower', 0, 12], GRAINS[1]!),
    crab({ claws: ['overOpen', 'overShut'] }, 100, ['twoTowers', 0, 12]),
    crab({ claws: ['halfOpen', 'overShut'], look: 'right' }, 120, ['straight', 0, 12], GRAINS[0]!),
    crab({ claws: ['halfOpen', 'shut'], look: 'right' }, 200, ['leaning', 0, 12]),
    crab({ claws: ['halfShut', 'halfOpen'], look: 'wink' }, 160, ['leaning', 0, 12]),
    crab({ claws: ['shut', 'open'] }, 120, ['flag', 2, 0], ['leaning', 0, 12]),
    crab({ claws: ['open', 'open'], look: 'smiling' }, 120, ...FINISHED),
    crab({ claws: ['wide', 'wide'], look: 'smiling' }, 200, ...FINISHED),
    // What is that noise?
    crab({ claws: ['open', 'halfOpen'], look: 'right' }, 120, ...FINISHED, ['wave', 24, 4]),
    crab({ claws: ['halfOpen', 'halfShut'], look: 'right' }, 100, ...FINISHED, ['wave', 16, 4]),
    crab({ claws: ['overShut', 'overShut'], look: 'shut' }, 80, ...FINISHED, ['wave', 6, 4]),
    crab({ claws: 'overShut', look: 'shut' }, 80, ...FINISHED, ['wave', -4, 4], ['bubble', 14, 12]),
    { isGone: true, over: [['sea', -2, 0], ['bubble', 4, 8], ['bubble', 18, 16]], ms: 80 },
    crab({ claws: 'wide' }, 100, ['sea', -2, 8], ['flag', 20, 2], ['bubble', 10, 16]),
    crab({ claws: ['shut', 'wide'], look: 'shut' }, 100, ['sea', -2, 12], ['flag', 14, 4], ['bubble', 20, 16]),
    crab({ claws: ['wide', 'halfOpen'], look: 'crossed' }, 120, ['sea', -2, 16], ['flag', 2, 2]),
    crab({ claws: ['halfShut', 'lowStump'], body: 'dips', mouth: 'oh', look: 'open' }, 160, ['puddles', -2, 20], ['flagLies', 8, 20]),
    crab({ claws: ['halfShut', 'halfOpen'], mouth: 'frown', look: 'inward' }, 240, ['low', 2, 20], ['flagLies', 8, 20]),
    // A clean beach!
    crab({ claws: ['shut', 'wide'], mouth: 'grin', look: 'smiling', body: 'steps' }, 160, ['low', 2, 20], ['flag', 2, 0]),
    crab({ claws: 'reachShut', look: 'shut' }, 80, ['heap', 2, 16]),
    crab({ claws: ['wide', 'halfShut'], look: 'right' }, 80, ['wall', 0, 12], GRAINS[0]!),
    crab({ claws: ['overShut', 'wide'], look: 'left' }, 80, ['oneTower', 0, 12], GRAINS[1]!),
    crab({ claws: ['overOpen', 'overShut'] }, 80, ['twoTowers', 0, 12], GRAINS[0]!),
    crab({ claws: ['wide', 'overShut'], look: 'right' }, 100, ['straight', 0, 12]),
    // No. It was not like that.
    crab({ claws: ['halfOpen', 'halfOpen'], look: 'right' }, 240, ['straight', 0, 12]),
    crab({ claws: ['halfShut', 'overShut'], look: 'wink' }, 160, ['straight', 0, 12]),
    crab({ claws: ['halfOpen', 'shut'], look: 'shut' }, 120, ['leaning', 0, 12], GRAINS[1]!),
    crab({ claws: ['shut', 'open'] }, 100, ['flag', 2, 0], ['leaning', 0, 12]),
    crab({ claws: ['open', 'open'], look: 'smiling' }, 120, ...FINISHED),
    crab({ claws: ['wide', 'wide'], look: 'smiling' }, 240, ...FINISHED),
    // Come on, then, once more.
    crab({ claws: ['open', 'overOpen'], look: 'right' }, 120, ...FINISHED),
    crab({ claws: ['open', 'shut'], look: 'smiling' }, 120, ...FINISHED, ['wave', 24, 4]),
    crab({ claws: ['wide', 'wide'], look: 'smiling' }, 80, ...FINISHED, ['wave', 10, 4]),
    crab({ claws: 'wide', look: 'smiling' }, 80, ...FINISHED, ['wave', -4, 4], ['bubble', 10, 8], ['bubble', 20, 16]),
    crab({ claws: ['wide', 'shut'], look: 'smiling' }, 100, ['sea', -2, 12], ['bubble', 6, 16]),
    crab({ claws: ['shut', 'wide'], look: 'smiling', mouth: 'grin', body: 'steps' }, 120, ['puddles', -2, 20]),
    { ms: 160 },
  ],
}
