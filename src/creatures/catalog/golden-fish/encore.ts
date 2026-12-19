import { EMPTY } from '../../model/creature'
import { once } from '../../model/late'
import { layProps } from '../../model/scene'
import { BUBBLES, CROWN, fish, rowsOf } from './special'
import type { Parts } from './special'
import type { Grid } from '../../model/creature'
import type { Gaze } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** Of the frame with the room on its sides, and of the fish with the room before its lips. */
const [WIDTH, HEIGHT, LONG, HIGH] = [32, 24, 30, 20]

const LIPS = { shut: ['MM', 'MM', 'MM', 'MM'], ring: ['.MMM', 'M  M', 'M  M', '.MMM'] } satisfies Record<string, Grid>
const TAIL: Grid = ['...FFS', '..FFFS', '.FFFF.', 'FFFF..', 'FFFF..', '.FFFF.', '..FFFS', '...FFS']
/** And the fin under them. */
const SCALES: Grid = ['S..S..S', '.S..S..S', '.S..S..S', 'S..S..S', '.FFFF', '..FFFFF', '....FFF']
/** How wide and how high it is by now. The last is all there is room for. */
const SIZES = [[21, 15], [23, 16], [25, 18], [27, 20]] as const
/** Round from what it has drunk, and its crown elsewhere. Its face stays where it was. Full, it shows what is in it in place of its scales. */
function balloon(size: number, lips: keyof typeof LIPS, isFull = false): Grid {
  const [wide, high] = SIZES[size]!
  const isIn = (x: number, y: number) => Math.abs((2 * (x - 2) - wide + 1) / wide) ** 2.4 + Math.abs((2 * (y - HIGH + high) - high + 1) / high) ** 2.4 <= 1
  const body = Array.from({ length: HIGH }, (_, y) =>
    Array.from({ length: LONG }, (__, x) => (isIn(x, y) && !(isIn(x - 1, y) && isIn(x + 1, y) && isIn(x, y - 1) && isIn(x, y + 1)) ? 'O' : EMPTY)).join(''))
  return layProps(body, { scales: SCALES, tail: TAIL, lips: LIPS[lips] }, [['scales', isFull ? LONG : 13, 8], ['tail', wide, Math.floor(HIGH - high / 2 - 4)], ['lips', lips === 'ring' ? 0 : 1, 12]])
}

/** Glass on both sides and under it, so many rows high. */
const tank = (high: number): Grid => [
  ...Array<string>(HEIGHT - high).fill(''),
  ...Array<string>(high - 2).fill(`GG${EMPTY.repeat(WIDTH - 4)}GG`),
  ...Array<string>(2).fill('G'.repeat(WIDTH)),
]
/** Its surface, and a glimmer further down. */
const water = (from: string): Grid => [from, from.slice(4) + from.slice(0, 4), '', '', '', '', '', '.WWW....................WWWW', '', '', '', '', '.....................WWW']
const WAVE = 'WWWW....'.repeat(4).slice(0, WIDTH - 4)

const props = once(() => ({
  tank4: tank(4),
  tank10: tank(10),
  tank16: tank(16),
  tank24: tank(24),
  water: water(WAVE),
  waterMore: water([...WAVE].reverse().join('')),
  puddle: ['..WW.WWWW..WWWWWW..WWW.WW..', 'WWWWWWWWWWWWWWWWWWWWWWWWWWWW'],
  guest: ['..VVV..V', '.V VVVVV', '.VVVVVVV', '..VVV..V'],
  inside: ['WW..WWW..WWW..', '.WWW..WWW..WW.'],
  crown: CROWN,
  jet: ['WW.WW.WW', '.WWWWWW.', '..WWWW..', '..WWWW..', '..WWWW..', '..WWWW..'],
  sprays: ['W..............W', '.WW..........WW.', '...W........W...', 'W..............W'],
  drop: ['.W', 'WW', 'WW'],
} satisfies Special['props']))

const at = (name: keyof ReturnType<typeof props>, x: number, y: number, flip?: 'flip'): Placed => [name, x - 2, y, flip]
const acts = (ms: number, parts: Parts, eyes: Gaze, behind: Placed[], over: Placed[] = []): SceneStep => ({ left: rowsOf(fish(parts)), eyes, behind, over, ms })
const swollen = (ms: number, size: number, lips: keyof typeof LIPS, eyes: Gaze, over: Placed[], behind: Placed[] = []): SceneStep => ({ left: rowsOf(balloon(size, lips)), eyes, behind, over, ms })
/** With the water and the guest in its belly, the crown on top. */
const full = (ms: number, eyes: Gaze, x: number, guest: Placed, flip?: 'flip'): SceneStep => ({ left: rowsOf(balloon(3, 'shut', true)), eyes, x, over: [at('crown', 10 + x, 0), at('inside', 12 + x, 8, flip), guest], ms })

/** An aquarium grows around it, and it is too small. So the fish drinks it, with all that is in it, and is an aquarium itself. */
export const ENCORE: Special = {
  props,
  steps: () => [
    { eyes: 'left', ms: 120 },
    acts(160, { tail: 'folded', fin: 'leans' }, 'open', [at('tank4', 0, 0)]),
    acts(100, { tail: 'halfUp', crown: 'hops' }, 'left', [at('tank10', 0, 0), at('water', 2, 18)]),
    acts(100, { tail: 'up', fin: 'leans' }, 'right', [at('tank16', 0, 0), at('waterMore', 2, 10)]),
    acts(100, { tail: 'halfUp' }, 'open', [at('tank24', 0, 0), at('water', 2, 6)]),
    acts(160, { tail: 'wide' }, 'smiling', [at('tank24', 0, 0), at('waterMore', 2, 1), at('guest', 20, 4)]),
    acts(100, { tail: 'down', fin: 'leans', bubble: { rows: BUBBLES.tiny, x: 0, y: 4 } }, 'smiling', [at('tank24', 0, 0), at('water', 2, 1), at('guest', 20, 4)]),
    // No room to turn.
    acts(160, { body: 'puffed', tail: 'folded' }, 'open', [at('tank24', 0, 0), at('waterMore', 2, 1), at('guest', 18, 4, 'flip')]),
    acts(160, { tail: 'wide', fin: 'flat' }, 'right', [at('tank24', 0, 0), at('water', 2, 1), at('guest', 14, 4, 'flip')]),
    acts(240, { tail: 'folded', eye: 'sly' }, 'none', [at('tank24', 0, 0), at('waterMore', 2, 1), at('guest', 20, 4)]),
    // Bottoms up.
    acts(100, { body: 'gapes', tail: 'halfDown', fin: 'flat' }, 'closed', [at('tank24', 0, 0), at('water', 2, 4), at('guest', 14, 4, 'flip')]),
    swollen(120, 0, 'ring', 'closed', [at('crown', 10, 4)], [at('tank24', 0, 0), at('waterMore', 2, 8)]),
    swollen(120, 1, 'ring', 'closed', [at('crown', 10, 4)], [at('tank24', 0, 0), at('water', 2, 12)]),
    swollen(120, 2, 'ring', 'closed', [at('crown', 10, 2)], [at('tank16', 0, 0), at('waterMore', 2, 16)]),
    swollen(120, 3, 'ring', 'closed', [at('crown', 10, 0)], [at('tank10', 0, 0)]),
    swollen(160, 3, 'shut', 'closed', [at('crown', 10, 0)]),
    full(320, 'right', 0, at('guest', 18, 12)),
    full(200, 'open', 0, at('guest', 14, 12), 'flip'),
    // It shows what it has got.
    full(160, 'smiling', -2, at('guest', 14, 12, 'flip')),
    full(160, 'smiling', 2, at('guest', 18, 12, 'flip'), 'flip'),
    full(160, 'smiling', -2, at('guest', 18, 12)),
    // A hiccup.
    { left: rowsOf(balloon(3, 'shut', true)), eyes: 'open', over: [at('crown', 10, -1), at('inside', 12, 8, 'flip'), at('guest', 16, 12)], ms: 160 },
    { left: rowsOf(balloon(3, 'ring', true)), eyes: 'open', over: [at('crown', 10, 0), at('inside', 12, 8), at('guest', 12, 12)], ms: 200 },
    // The small one leaves by the same way as the water.
    swollen(120, 2, 'shut', 'closed', [at('jet', 10, 3), at('crown', 10, 0), at('sprays', 6, 2), at('guest', 18, 0, 'flip')]),
    swollen(120, 1, 'shut', 'closed', [at('jet', 10, 4), at('crown', 10, 0), at('sprays', 6, 4), at('guest', 20, 0, 'flip')]),
    swollen(100, 0, 'shut', 'closed', [at('jet', 10, 4), at('crown', 10, 0), at('sprays', 6, 1), at('guest', 24, 4, 'flip')]),
    acts(100, { body: 'puffed', tail: 'folded', fin: 'none', crown: 'none' }, 'closed', [at('puddle', 2, 22)], [at('crown', 9, 0), at('drop', 4, 2), at('guest', 28, 12, 'flip')]),
    acts(200, { tail: 'halfDown', fin: 'flat', crown: 'askew' }, 'open', [at('puddle', 2, 22)]),
    acts(200, { body: 'puffed', tail: 'halfUp', fin: 'leans' }, 'right', [at('puddle', 2, 22)]),
    { eyes: 'smiling', ms: 160 },
    { ms: 120 },
  ],
}
