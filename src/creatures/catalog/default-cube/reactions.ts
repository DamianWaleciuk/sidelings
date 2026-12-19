import { once } from '../../model/late'
import { lay } from '../../model/scene'
import { BEATEN, cube, face, within } from './special'
import type { Grid } from '../../model/creature'
import type { Reactions } from '../../model/reactions'
import type { Placed, SceneStep } from '../../model/scene'

const CROSS: Grid = ['..HH..', 'HHHHHH', '..HH..', '..HH..', '..HH..', '..HH..']
/** The arrow of taking a step back. */
const UNDO: Grid = ['....UU....', '..UUUU....', 'UUUUUUUU..', '..UUUU.UU.', '....UU..UU', '........UU', '.......UU.', '...UUUUU..']
const UNDONE: Grid = [...UNDO[0]!].map((_, x) => UNDO.map(row => row[row.length - 1 - x]).join(''))

/** What is left of it: a place where something was, turned and pulled in by so much. */
const trace = (dashes: number, yaw = 0, up = 0, size = 1) => cube({ dashes, yaw, up, wide: 7.5 * size, high: 5.5 * size, deep: 2 * size, tall: 2 * size })

const props = once(() => ({
  marching: lay(trace(2), CROSS, 7, 10),
  cross: CROSS,
  undo: UNDO,
  undone: UNDONE,
  turns: trace(0, 30),
  turnsMore: trace(2, 60, 1, 0.9),
  spins: trace(0, 30, 3, 0.75),
  spinsMore: trace(2, 60, 4, 0.6),
  small: trace(0, 0, 5, 0.45),
  born: cube({ wide: 4, high: 3, deep: 1, tall: 1, up: 6, yaw: 40 }),
  grows: cube({ wide: 6, high: 4.5, up: 4, yaw: -30 }),
  wakes: cube({ up: 4, high: 5, marks: face('closed') }),
  lands: cube({ high: 4, wide: 8.5, marks: face('closed', 'nose', 0, -1) }),
  checks: cube({ yaw: -35, marks: face('open') }),
  checksMore: cube({ yaw: 28, marks: face('open', 'nose', 1) }),
  flash: ['U....UU....U', '.U...UU...U.', '............', '............', 'UU........UU', 'UU........UU', '............', '............', '.U...UU...U.', 'U....UU....U'],
} satisfies Reactions['props']))

const at = (name: keyof ReturnType<typeof props> | 'grave', x = -2, y = 0): Placed => [name, x, y]
const shown = (ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over, ms })

/** Deleted by mistake: somebody takes it back, and it is built again from its outline. */
export const REACTIONS: Reactions = {
  palette: { H: '#c9d1dc', U: '#ffe14d' },
  burst: {
    palette: { Y: '#fff07a', O: '#ff7a2f', B: '#4da3ff', R: '#ff5aa5', G: '#6fe08a' },
    // A corner to pull at, and a cube smaller than itself.
    bits: [['YYYY', 'Y..Y', 'Y..Y', 'YYYY'], ['..BBBB', '.B..BB', 'BBBB.B', 'B..B.B', 'B..BB.', 'BBBB..']],
    way: 'ring',
  },
  hurt: () => ({ left: BEATEN(), mouth: 'open' }),
  grave: () => lay(within(trace(0)), CROSS, 5, 6),
  props,
  risen: () => [
    shown(200, at('grave', 0)),
    shown(80, at('marching')),
    shown(80, at('grave', 0)),
    shown(120, at('marching'), at('undo', 6, 0)),
    shown(80, at('turns'), at('cross', 5, 12), at('undone', 6, 0)),
    shown(80, at('turnsMore'), at('cross', 5, 16), at('undo', 6, 0)),
    shown(80, at('spins'), at('undone', 4, 0)),
    shown(80, at('spinsMore')),
    shown(80, at('small')),
    shown(80, at('flash', 4, 2)),
    shown(80, at('born')),
    shown(80, at('grows')),
    shown(80, at('wakes')),
    { lift: 4, ms: 160 },
    shown(80, at('lands')),
    { lift: 4, eyes: 'smiling', ms: 120 },
    shown(120, at('checks')),
    shown(120, at('checksMore')),
    { eyes: 'smiling', ms: 200 },
    { ms: 160 },
  ],
}
