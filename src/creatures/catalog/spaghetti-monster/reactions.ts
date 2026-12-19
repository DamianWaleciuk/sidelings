import { once } from '../../model/late'
import { layProps } from '../../model/scene'
import { as, at, BODIES, poses, props as scenery, whole } from './special'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'
import type { Placed, SceneStep } from '../../model/scene'

/** The hat is crushed on this side, and the noodles are in shock. */
const CRUSHED: HalfRows = {
  0: '..FFFF........',
  1: '..FFFFFF......',
  2: '......FFFFGGFF',
  3: '...FFFFFFFFFFF',
  4: 'O.O.OO........',
  5: '.O.OO.........',
  6: 'O..O..........',
  7: '.OO.O.........',
}
/** On this one somebody has begun to eat: a fork, with noodles round it. The meatball is gone. */
const FORKED: HalfRows = {
  0: '..F...........',
  1: '..F.........FF',
  2: '..F.....GGFFFF',
  3: '..F..FFFFFFFFF',
  4: '..F...........',
  5: '.FFF..........',
  6: 'FFFFF.........',
  7: 'F.F.F.........',
  8: 'F.F.F.O.....RR',
  9: 'F.F.F.O....RRR',
  10: 'F.F.F..O...RRR',
  11: 'F.F.F..O....RR',
  12: 'OOOOO.O.......',
  13: '.OOOOO.OO.....',
  14: 'OOOOO...OOO...',
  15: '.OOOOO....OOOO',
  16: '..OO.O.OOO....',
  17: '.OOOO.O...OOOO',
  18: '..OO.O.OO.O...',
  19: '...OOO..O.OO.O',
}

const props = once(() => ({
  ...scenery(),
  plate: ['DDDDDDDDDDDDDDDDDDDDDDDDDDDD', '.DD......................DD.', '..DDDDDDDDDDDDDDDDDDDDDDDD..', '.......DDDDDDDDDDDDDD.......'],
  /** On its edge, as it rolls away. */
  plateRolls: ['..DDDD', '.DD..DD', 'DD.DD.DD', 'DD.DD.DD', 'DD.DD.DD', 'DD.DD.DD', '.DD..DD', '..DDDD'],
  portion: layProps(whole(BODIES.heap), { ball: ['.RR.', 'RRRR', 'RRRR', '.RR.'] }, [['ball', 6, 4], ['ball', 22, 4]]),
} satisfies Reactions['props']))

/** What was left on the plate. The fork still stands in it, and the hat hangs on the fork. */
const GRAVE = once((): Grid => layProps(Array<string>(20).fill('.'.repeat(28)), props(), [at('portion', 0, 8), at('fork', 12, -6), at('hatTilts', 0, 2), ['plate', 0, 16]]))

const shown = (ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over, ms })
/** On its plate, so a row of characters higher. */
const ON_PLATE = -4
const served = (ms: number, ...over: Placed[]): SceneStep => shown(ms, ...over, ['plate', 0, 20])

const risen = once(() => [
  shown(240, ['grave', 0, 0]),
  shown(80, ['grave', 2, 0]),
  shown(80, ['grave', -2, 0]),
  // There are eyes in the portion.
  served(160, at('fork', 12, -2), at('hatTilts', 0, 4), as({ body: 'lies', hat: 'gone', eyes: 'left' }, ON_PLATE)),
  served(160, at('fork', 12, -2), at('hatTilts', 0, 4), as({ body: 'squirms', hat: 'gone', eyes: 'right' }, ON_PLATE)),
  served(80, at('fork', 12, -4), at('hatTilts', 0, 0), as({ body: 'lies', hat: 'gone', eyes: 'wide', arms: 'stretches' }, ON_PLATE)),
  served(80, at('fork', 12, -8), as({ body: 'slumps', hat: 'gone', eyes: 'huge', arms: 'up' }, ON_PLATE)),
  served(160, as({ body: 'bristles', hat: 'gone', eyes: 'huge', isGasping: true }, ON_PLATE)),
  served(160, as({ body: 'slumps', hat: 'down', arms: 'out' }, ON_PLATE)),
  // The plate goes, and nobody has seen it.
  shown(120, as({ hat: 'tilts', eyes: 'open' }, ON_PLATE), at('plateRolls', 0, 16)),
  shown(80, as({ body: 'slumps', hat: 'tilts', eyes: 'left' }), at('plateRolls', -4, 16)),
  shown(160, as({ body: 'bristles', hat: 'tilts', eyes: 'left' })),
  shown(120, as({ body: 'sways', hat: 'tiltsBack', eyes: 'right', arms: ['none', 'holds'] })),
  { eyes: 'closed', ms: 120 },
  { ms: 240 },
] as const satisfies Reactions['risen'])

export const REACTIONS: Reactions = {
  palette: { D: '#6fb7e8' },
  burst: {
    palette: { Y: '#fff07a', R: '#ff5a3d', B: '#4aa8ff', G: '#4fd06a', P: '#ff7ad0' },
    // A meatball with pepper in it, and a noodle.
    bits: [['.RRR.', 'RR.RR', 'RRRRR', 'R.RRR', '.RRR.'], ['.YY...', 'Y..Y..', 'Y..Y..', '...Y.Y', '....Y.']],
    way: 'swirl',
  },
  hurt: { left: CRUSHED, right: FORKED, mouth: 'open' },
  grave: GRAVE,
  props: once(() => {
    // The steps first: they ask for the poses.
    risen()
    return { ...props(), ...poses }
  }),
  risen,
}
